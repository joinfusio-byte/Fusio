// `next dev` on this computer against the live API, so local and production share one database.
// The browser calls /api here; a small forwarder on port 4100 passes it to the live API, through the office proxy if there is one.
// Port 4100 leaves 4000 free, so `pnpm e2e` can run while this is open.
import { spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { connect } from "node:net";
import { fileURLToPath } from "node:url";

// Read before .env: Node only acts on this setting if it was there at start-up.
const proxied = process.env.NODE_USE_ENV_PROXY === "1";
process.loadEnvFile(fileURLToPath(new URL("../../.env", import.meta.url)));
delete process.env.PORT;
for (const name of ["SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY"]) {
  // Without these the app would fall back to the test users.
  if (!process.env[name]) throw new Error(`Set ${name} in the root .env (same value as the Vercel web project).`);
}
const live = (process.env.LIVE_API_URL || "https://fusio-two.vercel.app").replace(/\/+$/, "");
process.env.API_URL = "http://127.0.0.1:4100";

// A new PowerShell window has no proxy settings, so look for the office proxy and start again with it.
const listening = (port) => new Promise((done) => {
  const socket = connect(port, "127.0.0.1");
  socket.on("connect", () => { socket.destroy(); done(true); });
  socket.on("error", () => done(false));
});
if (!proxied) {
  const proxy = process.env.HTTPS_PROXY || ((await listening(3128)) ? "http://127.0.0.1:3128" : "");
  if (proxy) {
    const env = { ...process.env, NODE_USE_ENV_PROXY: "1", HTTPS_PROXY: proxy, NO_PROXY: "localhost,127.0.0.1" };
    process.exit(spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { stdio: "inherit", env }).status ?? 0);
  }
}

createServer(async (req, res) => {
  try {
    const headers = {};
    for (const name of ["authorization", "content-type", "accept", "idempotency-key"]) if (req.headers[name]) headers[name] = req.headers[name];
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const answer = await fetch(live + req.url, { method: req.method, headers, body: chunks.length ? Buffer.concat(chunks) : undefined, redirect: "manual" });
    res.writeHead(answer.status, { "content-type": answer.headers.get("content-type") ?? "application/json" });
    res.end(Buffer.from(await answer.arrayBuffer()));
  } catch (error) {
    console.error("Cannot reach the live API:", error.cause?.code ?? error.message);
    res.writeHead(502, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: { code: "BAD_GATEWAY", message: "Cannot reach the live API." } }));
  }
}).listen(4100, "127.0.0.1", () => console.log(`LIVE DATA: /api goes to ${live}${proxied ? " through the proxy" : ""}`));

process.argv.splice(2, Infinity, "dev", "-H", "127.0.0.1");
createRequire(import.meta.url)("next/dist/bin/next");
