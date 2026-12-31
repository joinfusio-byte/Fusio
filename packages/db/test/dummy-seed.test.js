import test from "node:test";
import assert from "node:assert";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

const pg = new PGlite();
const db = drizzle(pg);
await migrate(db, { migrationsFolder: fileURLToPath(new URL("../migrations", import.meta.url)) });
const seedSql = await readFile(new URL("../supabase/dummy-seed.sql", import.meta.url), "utf8");
const removeSql = await readFile(new URL("../supabase/dummy-remove.sql", import.meta.url), "utf8");
const count = async (sql) => Number((await pg.query(sql)).rows[0].n);
const dummy = (table, col = "id") => count(`select count(*) n from ${table} where ${col}::text like 'd0000000-%'`);

test("dummy seed is idempotent and removable", async () => {
  await pg.exec(seedSql);
  await pg.exec(seedSql);
  assert.equal(await dummy("creator_profiles", "user_id"), 20);
  assert.equal(await dummy("users"), 24);
  assert.equal(await dummy("agencies"), 3);
  assert.equal(await count("select count(*) n from agencies where id::text like 'd0000000-%' and kind='brand' and approval_status='approved' and plan='free'"), 2);
  assert.equal(await dummy("campaigns"), 6);
  assert.equal(await count("select count(*) n from campaigns where id::text like 'd0000000-%' and status='published' and deadline > current_date"), 6);
  assert.equal(await dummy("applications"), 16);
  assert.equal(await dummy("pr_assignments"), 1);
  assert.equal(await dummy("pr_rows"), 4);
  assert.equal(await count("select count(*) n from circles where slug in ('chennai','coimbatore','coimbatorelocalshops','foodreviewchennai','travelopportunities')"), 5);
  assert.ok((await count("select count(*) n from community_posts where id::text like 'd0000000-%'")) >= 4);
  assert.equal(await count("select count(*) n from applications where id::text like 'd0000000-%' and status='Paid'"), 2);
  assert.equal(await dummy("payments", "application_id"), 2);
  // Rows other features may add against dummy users must not block removal.
  await pg.exec(`insert into reports(reporter_id, agency_id, reason) values ('d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8000-000000000201','dummy check');
    insert into user_blocks(blocker_id, blocked_id) values ('d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8000-000000000002');
    insert into push_subscriptions(endpoint,user_id,p256dh,auth) values ('https://example.com/dummy','d0000000-0000-4000-8000-000000000001','x','y');
    insert into platform_admins(user_id) values ('d0000000-0000-4000-8000-000000000001');
    insert into idempotency_keys(user_id,key,fingerprint) values ('d0000000-0000-4000-8000-000000000001','dummy-key','x');`);
  await pg.exec(removeSql);
  assert.equal(await dummy("users"), 0);
  assert.equal(await dummy("campaigns"), 0);
  assert.equal(await dummy("applications"), 0);
  assert.equal(await dummy("agencies"), 0);
  assert.equal(await count("select count(*) n from circles where slug in ('chennai','coimbatore','coimbatorelocalshops','foodreviewchennai','travelopportunities')"), 5);
});
