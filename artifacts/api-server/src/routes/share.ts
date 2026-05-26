import { Router, type IRouter, type Request, type Response } from "express";
import crypto from "crypto";

const router: IRouter = Router();

const TTL_MS = 30 * 60 * 1000;
const MAX_BODY_BYTES = 5 * 1024 * 1024;

interface ShareEntry {
  payload: unknown;
  expiresAt: number;
  projectName: string;
}

const store = new Map<string, ShareEntry>();

function pruneExpired() {
  const now = Date.now();
  for (const [key, entry] of store.entries()) {
    if (entry.expiresAt < now) store.delete(key);
  }
}

router.post("/share", (req: Request, res: Response) => {
  pruneExpired();

  const contentLength = Number(req.headers["content-length"] ?? 0);
  if (contentLength > MAX_BODY_BYTES) {
    res.status(413).json({ error: "Payload too large (max 5 MB)" });
    return;
  }

  const body = req.body as { payload?: unknown; projectName?: string };
  if (!body?.payload) {
    res.status(400).json({ error: "Missing payload" });
    return;
  }

  const token = crypto.randomBytes(12).toString("base64url");
  store.set(token, {
    payload: body.payload,
    expiresAt: Date.now() + TTL_MS,
    projectName: typeof body.projectName === "string" ? body.projectName : "Project",
  });

  res.json({ token, expiresInMs: TTL_MS });
});

router.get("/share/:token", (req: Request, res: Response) => {
  const token = String(req.params.token);
  const entry = store.get(token);
  if (!entry) {
    res.status(404).json({ error: "Not found or expired" });
    return;
  }
  if (entry.expiresAt < Date.now()) {
    store.delete(token);
    res.status(410).json({ error: "Link has expired" });
    return;
  }
  res.json({ payload: entry.payload, projectName: entry.projectName, expiresAt: entry.expiresAt });
});

export default router;
