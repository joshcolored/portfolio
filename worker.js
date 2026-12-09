const chatJson = (body, status = 200, headers = {}) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });

export class CommunityChat {
  constructor(state) {
    this.sql = state.storage.sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS messages (
        sequence INTEGER PRIMARY KEY,
        id TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        message TEXT NOT NULL,
        createdAt TEXT NOT NULL
      )
    `);
  }

  listMessages() {
    return this.sql.exec(`
      SELECT id, name, message, createdAt FROM messages
      ORDER BY sequence DESC LIMIT 100
    `).toArray().reverse();
  }

  async fetch(request) {
    if (request.method === "GET") {
      return chatJson({ messages: this.listMessages() });
    }

    if (request.method !== "POST") {
      return chatJson({ error: "Method not allowed." }, 405, { Allow: "GET, POST" });
    }

    if (request.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
      return chatJson({ error: "Expected a JSON message." }, 415);
    }

    const body = await request.json().catch(() => null);
    const name = typeof body?.name === "string" ? body.name.trim().slice(0, 40) : "";
    const message = typeof body?.message === "string" ? body.message.trim().slice(0, 240) : "";

    if (!name || !message) {
      return chatJson({ error: "Name and message are required." }, 400);
    }

    const id = typeof body.id === "string" && /^[a-f0-9-]{36}$/i.test(body.id)
      ? body.id
      : crypto.randomUUID();
    const createdAt = new Date().toISOString();
    this.sql.exec(`
      INSERT INTO messages (id, name, message, createdAt) VALUES (?, ?, ?, ?)
      ON CONFLICT(id) DO NOTHING
    `, id, name, message, createdAt);

    return chatJson({ messages: this.listMessages() }, 201);
  }
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== "/api/community-chat") {
      return env.ASSETS.fetch(request);
    }

    try {
      return await env.COMMUNITY_CHAT.getByName("public").fetch(request);
    } catch (error) {
      console.error("Community chat request failed", error);
      return chatJson({ error: "Community chat is temporarily unavailable." }, 503);
    }
  },
};
