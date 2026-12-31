import test from "node:test";
import assert from "node:assert";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { eq } from "drizzle-orm";
import { deriveStep, STEP_LABELS } from "@fusio/types";
import { changeStatus } from "../src/applications.ts";
import { markPosted, markVerified, reviewContent, submitContent } from "../src/deliverables.ts";
import * as s from "../src/schema.ts";
import { ids, seed } from "../src/seed.ts";

const db = drizzle(new PGlite());
await migrate(db, { migrationsFolder: fileURLToPath(new URL("../migrations", import.meta.url)) });
await seed(db);
const code = (c) => (e) => e.code === c;

test("step derivation covers all eight steps and exits", () => {
  assert.deepEqual([...STEP_LABELS], ["Applied", "Shortlisted", "Selected", "Terms accepted", "Draft approved", "Posted", "Verified", "Paid"]);
  const at = new Date();
  assert.equal(deriveStep({ status: "Applied" }).step, 1);
  assert.equal(deriveStep({ status: "Shortlisted" }).step, 2);
  assert.equal(deriveStep({ status: "Selected" }).step, 3);
  assert.equal(deriveStep({ status: "Selected", termsAcceptedAt: at }).label, "Terms accepted");
  assert.equal(deriveStep({ status: "Content Submitted" }).step, 4);
  assert.equal(deriveStep({ status: "Approved" }).label, "Draft approved");
  assert.equal(deriveStep({ status: "Approved", postedAt: at }).step, 6);
  assert.equal(deriveStep({ status: "Approved", postedAt: at, verifiedAt: at }).step, 7);
  assert.equal(deriveStep({ status: "Paid" }).step, 8);
  for (const exit of ["Rejected", "Withdrawn", "Closed", "Cancelled"]) assert.deepEqual(deriveStep({ status: exit }), { kind: "exit", step: 0, label: exit });
});

test("Instagram gate blocks Selected until verified", async () => {
  await db.update(s.creatorProfiles).set({ igVerified: null }).where(eq(s.creatorProfiles.userId, ids.arun));
  await changeStatus(db, ids.owner, ids.arunApplication, "Shortlisted");
  await assert.rejects(changeStatus(db, ids.owner, ids.arunApplication, "Selected"), code("INSTAGRAM_NOT_VERIFIED"));
  await db.update(s.creatorProfiles).set({ igVerified: "arun.sample" }).where(eq(s.creatorProfiles.userId, ids.arun));
  await changeStatus(db, ids.owner, ids.arunApplication, "Selected");
  const [app] = await db.select().from(s.applications).where(eq(s.applications.id, ids.arunApplication));
  assert.equal(app.status, "Selected");
});

test("only the runner marks Posted then Verified, in order", async () => {
  // Priya starts Selected in the seed.
  await submitContent(db, ids.priya, ids.application, "https://example.com/draft");
  const [draft] = await db.select().from(s.deliverables).where(eq(s.deliverables.applicationId, ids.application));
  await assert.rejects(markPosted(db, ids.owner, ids.application), code("INVALID_TRANSITION"));
  await reviewContent(db, ids.owner, draft.id, "approved");
  await assert.rejects(markVerified(db, ids.owner, ids.application), code("INVALID_TRANSITION"));
  await assert.rejects(markPosted(db, ids.outsider, ids.application), code("NOT_FOUND"));
  await assert.rejects(markPosted(db, ids.priya, ids.application), code("NOT_FOUND"));
  await markPosted(db, ids.owner, ids.application, "https://www.instagram.com/p/sample/");
  await assert.rejects(markVerified(db, ids.outsider, ids.application), code("NOT_FOUND"));
  await markVerified(db, ids.owner, ids.application);
  const [app] = await db.select().from(s.applications).where(eq(s.applications.id, ids.application));
  assert.ok(app.postedAt && app.postedBy === ids.owner && app.verifiedAt && app.verifiedBy === ids.owner);
  const notes = await db.select().from(s.notifications).where(eq(s.notifications.userId, ids.priya));
  assert.ok(notes.some((n) => n.kind === "application.Posted") && notes.some((n) => n.kind === "application.Verified"));
});

test("cancel mapping: reason at Selected, none after Draft approved", async () => {
  await assert.rejects(changeStatus(db, ids.owner, ids.arunApplication, "Cancelled"), code("REASON_REQUIRED"));
  await assert.rejects(changeStatus(db, ids.owner, ids.application, "Cancelled", "Too late"), code("INVALID_TRANSITION"));
  await changeStatus(db, ids.arun, ids.arunApplication, "Cancelled", "Cannot do it");
  const [app] = await db.select().from(s.applications).where(eq(s.applications.id, ids.arunApplication));
  assert.equal(app.status, "Cancelled");
});
