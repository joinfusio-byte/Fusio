// Fixed one-minute window. Writes are also counted in the database when a store is given, so all API instances share the limit.
import { createHash } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import type { Context } from "./context.js";

// Vercel sets x-forwarded-for itself. Elsewhere a caller could fake it, so it is ignored.
export const address = (req: IncomingMessage) => (process.env.VERCEL && String(req.headers["x-forwarded-for"] ?? "").split(",")[0]!.trim()) || req.socket.remoteAddress;

export function rateLimit(userFor: Context["userFor"], reads = 600, writes = 60, now = Date.now, store?: (key: string, window: number) => Promise<number>) {
  const hits = new Map<string, number>();
  let window = 0;
  return (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const current = Math.floor(now() / 60_000);
    if (current !== window) { window = current; hits.clear(); }
    const write = req.method !== "GET" && req.method !== "HEAD";
    // Signed-in users are counted separately. Everyone else is counted by address.
    const key = `${write ? "w" : "r"}:${userFor(req.headers) ?? address(req)}`;
    const count = (hits.get(key) ?? 0) + 1;
    hits.set(key, count);
    const refuse = () => {
    res.writeHead(429, { "content-type": "application/json", "retry-after": String(60 - Math.floor((now() % 60_000) / 1000)) });
    res.end(JSON.stringify({ error: { code: "RATE_LIMITED", message: "Too many requests. Wait a minute and try again.", details: { requestId: res.getHeader("x-request-id") } } }));
    };
    if (count > (write ? writes : reads)) return refuse();
    if (!write || !store) return next();
    // Hashed, so no address is stored. If the database fails, the in-memory count above still applies.
    store(createHash("sha256").update(key).digest("hex"), current).then((total) => (total > writes ? refuse() : next()), () => next());
  };
}
