/* eslint-env node */
import { promises as fs } from "node:fs";
import path from "node:path";

const dbPath = path.join("/tmp", "community-chat.db");

const readMessages = async () => {
  try {
    const raw = await fs.readFile(dbPath, "utf8");
    const parsed = JSON.parse(raw);

    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
};

const writeMessages = async (messages) => {
  await fs.writeFile(dbPath, `${JSON.stringify(messages, null, 2)}\n`, "utf8");
};

const parseBody = (request) => {
  if (!request.body) return {};
  if (typeof request.body === "object") return request.body;

  return JSON.parse(request.body);
};

export default async function handler(request, response) {
  try {
    if (request.method === "GET") {
      const messages = await readMessages();
      response.status(200).json({ messages });
      return;
    }

    if (request.method === "POST") {
      const body = parseBody(request);
      const name = String(body.name || "").trim().slice(0, 40);
      const message = String(body.message || "").trim().slice(0, 240);

      if (!name || !message) {
        response.status(400).json({ error: "Name and message are required." });
        return;
      }

      const messages = await readMessages();
      const nextMessage = {
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        name,
        message,
        createdAt: new Date().toISOString(),
      };

      messages.push(nextMessage);
      await writeMessages(messages);
      response.status(201).json({ message: nextMessage, messages });
      return;
    }

    response.setHeader("Allow", "GET, POST");
    response.status(405).json({ error: "Method not allowed." });
  } catch (error) {
    response.status(500).json({ error: error.message || "Chat API failed." });
  }
}
