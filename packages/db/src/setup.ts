// Creates or updates the tables in DATABASE_URL. Adds sample data only to an empty database with DEV_LOGIN=1.
import { fileURLToPath } from "node:url";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { seedSample } from "./local.ts";
import { connect } from "./remote.ts";
import { users } from "./schema.ts";

const { DATABASE_URL, DEV_LOGIN } = process.env;
if (!DATABASE_URL) throw new Error("Set DATABASE_URL in .env first.");
const { db, close } = await connect(DATABASE_URL);
await migrate(db, { migrationsFolder: fileURLToPath(new URL("../migrations", import.meta.url)) });
console.log("Tables are up to date.");
if (DEV_LOGIN === "1" && !(await db.select({ id: users.id }).from(users).limit(1)).length) {
  await db.transaction((tx) => seedSample(tx, true));
  console.log("Added sample data.");
}
await close();
