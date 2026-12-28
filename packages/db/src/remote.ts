// A hosted PostgreSQL database such as Supabase.
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";

/** Supabase signs its database certificate itself, so its CA file is needed to check it. */
const caFile = fileURLToPath(new URL("../../../supabase-ca.crt", import.meta.url));

export async function connect(url: string) {
  const address = new URL(url);
  // These would override the certificate check below.
  for (const key of [...address.searchParams.keys()]) if (key.startsWith("ssl")) address.searchParams.delete(key);
  const local = ["localhost", "127.0.0.1"].includes(address.hostname);
  // A host has no certificate file, so DATABASE_CA can hold the certificate text instead.
  const ca = local ? "" : process.env.DATABASE_CA || (existsSync(caFile) ? readFileSync(caFile, "utf8") : "");
  if (!local && !ca) throw new Error("Set DATABASE_CA, or save supabase-ca.crt in the project folder. Download it from Supabase (Database settings, SSL).");
  const pool = new pg.Pool({ connectionString: address.href, ssl: local ? false : { ca }, max: 5, connectionTimeoutMillis: 15_000 });
  // A dropped idle connection must not stop the server. The name only: messages can hold the address.
  pool.on("error", (error) => console.error(JSON.stringify({ level: "error", name: error.name })));
  await pool.query("select 1");
  return { db: drizzle(pool), close: () => pool.end() };
}
