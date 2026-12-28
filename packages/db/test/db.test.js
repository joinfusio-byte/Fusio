import test from "node:test";
import assert from "node:assert";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { ids, seed } from "../src/seed.ts";
import { agencyCan, canMove } from "../src/rules.ts";

const pg = new PGlite();
const db = drizzle(pg);
await migrate(db, { migrationsFolder: fileURLToPath(new URL("../migrations", import.meta.url)) });
await seed(db);
await pg.exec("set role app_user");
const as = async (who, query) => {
  await pg.query("select set_config('app.user_id', $1, false)", [ids[who] ?? ""]);
  return (await pg.query(query)).rows;
};
const phones = (who) => as(who, "select phone from user_contacts order by phone").then((r) => r.map((x) => x.phone));
const apply = (who, creator, campaign, status = "Applied") => as(who, `insert into applications (campaign_id, creator_id, quote_paise, status) values ('${ids[campaign]}', '${ids[creator]}', 1000, '${status}')`);

test("contact details open only to the selecting agency", async () => {
  assert.deepEqual(await phones("owner"), ["0000000001"]);
  assert.deepEqual(await phones("viewer"), []);
  assert.deepEqual(await phones("outsider"), []);
  assert.deepEqual(await phones("priya"), ["0000000001"]);
  assert.deepEqual(await phones("nobody"), []);
});
test("applications and drafts are private", async () => {
  assert.equal((await as("priya", "select id from applications")).length, 1);
  assert.equal((await as("outsider", "select id from applications")).length, 0);
  assert.equal((await as("priya", "select id from campaigns")).length, 1);
  assert.equal((await as("owner", "select id from campaigns")).length, 2);
});
test("database blocks forged and duplicate applications", async () => {
  await assert.rejects(apply("arun", "priya", "campaign"), /row-level security/);
  await assert.rejects(apply("arun", "arun", "draft"), /row-level security/);
  await assert.rejects(apply("arun", "arun", "campaign", "Selected"), /row-level security/);
  await assert.rejects(apply("arun", "arun", "campaign"), /one_active_application/);
  await assert.rejects(as("priya", "update applications set status = 'Paid'"), /permission denied/);
});
test("status moves and agency roles", () => {
  assert.ok(canMove("Shortlisted", "Selected", "agency"));
  assert.ok(!canMove("Applied", "Selected", "agency"));
  assert.ok(!canMove("Shortlisted", "Selected", "creator"));
  assert.ok(!canMove("Rejected", "Applied", "creator"));
  assert.ok(agencyCan("member", "Shortlisted"));
  assert.ok(!agencyCan("member", "Selected"));
  assert.ok(!agencyCan("viewer", "Shortlisted"));
});
