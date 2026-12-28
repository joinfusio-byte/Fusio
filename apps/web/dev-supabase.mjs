// `next dev` with the root .env, for Supabase sign-in.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

process.loadEnvFile(fileURLToPath(new URL("../../.env", import.meta.url)));
delete process.env.PORT; // PORT in .env is the API's.
process.argv.splice(2, Infinity, "dev", "-H", "127.0.0.1");
createRequire(import.meta.url)("next/dist/bin/next");
