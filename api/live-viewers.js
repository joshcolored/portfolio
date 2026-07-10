/* eslint-env node */
import { promises as fs } from "node:fs";
import path from "node:path";

const dbPath = path.join("/tmp", "portfolio-live-viewers.db");
const liveViewerTtlMs = 30000;

const readViewers = async () => {
  try {
    const raw = await fs.readFile(dbPath, "utf8");
    const parsed = JSON.parse(raw);

    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed
      : {};
  } catch (error) {
    if (error.code === "ENOENT") return {};
    if (error instanceof SyntaxError) return {};
    throw error;
  }
};

const writeViewers = async (viewers) => {
  await fs.writeFile(dbPath, `${JSON.stringify(viewers, null, 2)}\n`, "utf8");
};

const parseBody = (request) => {
  if (!request.body) return {};
  if (typeof request.body === "object") return request.body;

  return JSON.parse(request.body);
};

const pruneViewers = (viewers) => {
  const now = Date.now();

  return Object.fromEntries(
    Object.entries(viewers).filter(
      ([, lastSeen]) => now - Number(lastSeen) < liveViewerTtlMs,
    ),
  );
};

export default async function handler(request, response) {
  try {
    const viewers = pruneViewers(await readViewers());

    if (request.method === "GET") {
      await writeViewers(viewers);
      response.status(200).json({ count: Object.keys(viewers).length });
      return;
    }

    if (request.method === "POST") {
      const body = parseBody(request);
      const viewerId = String(body.viewerId || "").trim().slice(0, 100);

      if (!viewerId) {
        response.status(400).json({ error: "Viewer id is required." });
        return;
      }

      const nextViewers = {
        ...viewers,
        [viewerId]: Date.now(),
      };

      await writeViewers(nextViewers);
      response.status(200).json({ count: Object.keys(nextViewers).length });
      return;
    }

    if (request.method === "DELETE") {
      const body = parseBody(request);
      const viewerId = String(body.viewerId || "").trim().slice(0, 100);

      if (viewerId) {
        delete viewers[viewerId];
        await writeViewers(viewers);
      }

      response.status(200).json({ count: Object.keys(viewers).length });
      return;
    }

    response.setHeader("Allow", "GET, POST, DELETE");
    response.status(405).json({ error: "Method not allowed." });
  } catch (error) {
    response.status(500).json({ error: error.message || "Live viewers API failed." });
  }
}
