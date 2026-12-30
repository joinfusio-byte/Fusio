// Vercel picks the entry file by name and looks for this import, so the server starts here.
import "@nestjs/core";
import { createApp } from "./create-app.js";
import { authContext, devContext, noContext } from "./context.js";
import { readEnv } from "./env.js";

async function main() {
  const { NODE_ENV, PORT, DEV_LOGIN, SUPABASE_URL } = readEnv(process.env);
  const context = DEV_LOGIN ? await devContext(process.env, true) : SUPABASE_URL ? await authContext(process.env, true) : noContext;
  const app = await createApp(true, context);
  // Keep idle connections open longer than the web proxy does. With Node's 5 second default the proxy
  // can reuse a connection just as it closes, which shows as ECONNRESET and a failed screen.
  const server = app.getHttpServer();
  server.keepAliveTimeout = 65_000;
  server.headersTimeout = 66_000;
  // The stand-in login trusts a header, so it listens on this computer only.
  if (DEV_LOGIN) {
    await app.listen(PORT, "127.0.0.1");
    console.log(JSON.stringify({ level: "warn", message: `Stand-in login on http://127.0.0.1:${PORT}. ${process.env.DATABASE_URL ? "Using the DATABASE_URL database; changes are saved." : "Sample data in memory; nothing is saved."}` }));
  } else {
    // Outside production nothing needs to reach this from the network.
    if (NODE_ENV === "production") await app.listen(PORT);
    else await app.listen(PORT, "127.0.0.1");
    if (SUPABASE_URL) console.log(JSON.stringify({ level: "info", message: `Supabase sign-in on port ${PORT}. ${process.env.DATABASE_URL ? "Data is saved in the database." : "Sample data in memory; nothing is saved."}` }));
  }
}
void main();
