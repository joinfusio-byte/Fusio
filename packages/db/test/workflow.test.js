import test from "node:test";
import assert from "node:assert";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { changeStatus } from "../src/applications.ts";
import { addPost, join, listPosts, report } from "../src/community.ts";
import { markPaid, reviewContent, submitContent } from "../src/deliverables.ts";
import * as s from "../src/schema.ts";
import { ids, seed } from "../src/seed.ts";

const db = drizzle(new PGlite());
await migrate(db, { migrationsFolder: fileURLToPath(new URL("../migrations", import.meta.url)) });
await seed(db);
const code = (c) => (e) => e.code === c;

test("content, approval and payment move together", async () => {
  const { priya, owner, application: app } = ids;
  await assert.rejects(changeStatus(db, owner, app, "Paid"), code("INVALID_TRANSITION"));
  await assert.rejects(markPaid(db, owner, app), code("INVALID_TRANSITION"));
  await assert.rejects(submitContent(db, ids.arun, app, "https://example.com/r"), code("NOT_FOUND"));
  await submitContent(db, priya, app, "https://example.com/r");
  const [item] = await db.select().from(s.deliverables);
  await assert.rejects(reviewContent(db, ids.viewer, item.id, "approved"), code("INVALID_TRANSITION"));
  await reviewContent(db, owner, item.id, "approved");
  await markPaid(db, owner, app);
  assert.equal((await db.select().from(s.payments))[0].amountPaise, 400000);
  assert.equal((await db.select().from(s.notifications)).length, 3); // agency: submitted; creator: approved, paid
});
test("community access follows membership", async () => {
  const { arun, owner, campaign } = ids;
  await assert.rejects(listPosts(db, arun, campaign, "discussion"), code("NOT_FOUND"));
  await join(db, arun, campaign);
  await join(db, arun, campaign);
  await assert.rejects(listPosts(db, arun, campaign, "selected"), code("NOT_FOUND"));
  await assert.rejects(addPost(db, arun, campaign, "announcement", "Hi"), code("INVALID_TRANSITION"));
  const post = await addPost(db, owner, campaign, "announcement", "Welcome");
  assert.equal((await listPosts(db, arun, campaign, "announcement")).length, 1);
  await report(db, arun, post.id, "Spam");
  await assert.rejects(report(db, ids.outsider, post.id, "Spam"), code("NOT_FOUND"));
});
