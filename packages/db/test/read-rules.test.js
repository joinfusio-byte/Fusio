import test from "node:test";
import assert from "node:assert";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { ids, seed } from "../src/seed.ts";

const pg = new PGlite();
const db = drizzle(pg);
await migrate(db, { migrationsFolder: fileURLToPath(new URL("../migrations", import.meta.url)) });
await seed(db);
await pg.exec(`update campaigns set status = 'closed' where id = '${ids.campaign}'; set role app_user`);
const count = async (who, table) => {
  await pg.query("select set_config('app.user_id', $1, false)", [ids[who] ?? ""]);
  return (await pg.query(`select 1 from ${table}`)).rows.length;
};

test("applicants keep sight of a closed campaign, others do not", async () => {
  assert.equal(await count("priya", "campaigns"), 1);
  assert.equal(await count("nobody", "campaigns"), 0);
});
test("creator details are limited to the person and agencies they applied to", async () => {
  assert.equal(await count("priya", "creator_profiles"), 1);
  assert.equal(await count("owner", "creator_profiles"), 2);
  assert.equal(await count("outsider", "creator_profiles"), 0);
  assert.equal(await count("outsider", "users"), 1);
  assert.equal(await count("nobody", "users"), 0);
  assert.equal(await count("priya", "agency_members"), 0);
  assert.equal(await count("owner", "agency_members"), 1);
});
