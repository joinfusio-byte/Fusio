import { createApp } from "./app";
import { devContext, noContext } from "./context";
import { readEnv } from "./env";

async function main() {
  const { PORT, DEV_LOGIN } = readEnv(process.env);
  const context = DEV_LOGIN ? await devContext(process.env, true) : noContext;
  const app = await createApp(true, context);
  // The stand-in login trusts a header, so it listens on this computer only.
  if (DEV_LOGIN) {
    await app.listen(PORT, "127.0.0.1");
    console.log(JSON.stringify({ level: "warn", message: `Stand-in login and sample data on http://127.0.0.1:${PORT}. Nothing is saved.` }));
  } else await app.listen(PORT);
}
void main();
