import test from "node:test";
import assert from "node:assert";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { createCampaign, publishCampaign } from "../src/campaigns.ts";
import { create, join, leave, list, targets, view } from "../src/circles.ts";
import { addCirclePost, moderate, report } from "../src/community.ts";
import { ids, seed } from "../src/seed.ts";

const db = drizzle(new PGlite());
await migrate(db, { migrationsFolder: fileURLToPath(new URL("../migrations", import.meta.url)) });
await seed(db);
const code = (c) => (e) => e.code === c;
const { owner, outsider, priya, arun, agency } = ids;
const circle = (await list(db, null)).items.find((c) => c.slug === "coimbatore");

test("visitors see circles but no posts, members can post", async () => {
  assert.equal(circle.members, 0);
  await assert.rejects(addCirclePost(db, priya, circle.id, "discussion", "Hello"), code("NOT_FOUND"));
  await join(db, priya, circle.id);
  await assert.rejects(addCirclePost(db, priya, circle.id, "announcement", "News"), code("INVALID_TRANSITION"));
  await addCirclePost(db, priya, circle.id, "discussion", "Hello");
  assert.equal((await view(db, null, "coimbatore")).posts.length, 0);
  assert.equal((await view(db, arun, "coimbatore")).posts.length, 0);
  const [post] = (await view(db, priya, "coimbatore")).posts;
  assert.equal(post.body, "Hello");
  await assert.rejects(report(db, arun, post.id, "Spam"), code("NOT_FOUND"));
  await assert.rejects(moderate(db, priya, post.id, { removed: true }), code("FORBIDDEN"));
  await leave(db, priya, circle.id);
  assert.equal((await view(db, priya, "coimbatore")).posts.length, 0);
});

test("only admins create circles, and campaigns show in the circles they target", async () => {
  await assert.rejects(create(db, priya, { name: "newcircle", description: "Test" }), code("FORBIDDEN"));
  const made = await createCampaign(db, owner, agency, { title: "Circle test", area: "RS Puram", spots: 1, deadline: "2099-01-01", minPaise: 100000, maxPaise: 200000, deliverables: "1 reel", description: "A complete test campaign description.", circleIds: [circle.id] });
  assert.deepEqual(await targets(db, owner, made.id), { circleIds: [circle.id] });
  await assert.rejects(targets(db, outsider, made.id), code("NOT_FOUND"));
  assert.ok(!(await view(db, null, "coimbatore")).campaignIds.includes(made.id));
  await publishCampaign(db, owner, made.id);
  assert.ok((await view(db, null, "coimbatore")).campaignIds.includes(made.id));
});
