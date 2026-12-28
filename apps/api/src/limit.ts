// Fixed one-minute window, kept in memory: it covers one API process only.
import type { IncomingMessage, ServerResponse } from "node:http";
import type { Context } from "./context.js";

// Vercel sets x-forwarded-for itself. Elsewhere a caller could fake it, so it is ignored.
const address = (req: IncomingMessage) => (process.env.VERCEL && String(req.headers["x-forwarded-for"] ?? "").split(",")[0]!.trim()) || req.socket.remoteAddress;

export function rateLimit(userFor: Context["userFor"], reads = 600, writes = 60, now = Date.now) {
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
    if (count <= (write ? writes : reads)) return next();
    res.writeHead(429, { "content-type": "application/json", "retry-after": String(60 - Math.floor((now() % 60_000) / 1000)) });
    res.end(JSON.stringify({ error: { code: "RATE_LIMITED", message: "Too many requests. Wait a minute and try again.", details: { requestId: res.getHeader("x-request-id") } } }));
  };
}
