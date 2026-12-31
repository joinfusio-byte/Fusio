import test from "node:test";
import assert from "node:assert";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { eq } from "drizzle-orm";
import { adminProofKey, confirmProof, createAgency, createCampaign, me, proofKey, proofSlot, publishCampaign, rejectAgency, removeProof, saveAgencyProfile, saveProfile, verifyAgency } from "../src/campaigns.ts";
import { join, list, view } from "../src/circles.ts";
import { addCirclePost, addComment, vote } from "../src/community.ts";
import * as s from "../src/schema.ts";
import { ids, seed } from "../src/seed.ts";

const db = drizzle(new PGlite());
await migrate(db, { migrationsFolder: fileURLToPath(new URL("../migrations", import.meta.url)) });
await seed(db);
const code = (c) => (e) => e.code === c;
const uid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const [admin, pendingOwner, prUser, fresh] = [uid(201), uid(202), uid(203), uid(204)];
await db.insert(s.users).values([{ id: admin, name: "Admin" }, { id: pendingOwner, name: "Pending Owner" }, { id: prUser, name: "PR Person" }, { id: fresh, name: "Fresh" }]);
await db.insert(s.platformAdmins).values({ userId: admin });
const pending = await createAgency(db, pendingOwner, "Pending Brand", "brand");
await db.insert(s.prAssignments).values({ campaignId: ids.campaign, userId: prUser, tokenHash: "batch5-test-token", expiresAt: new Date(Date.now() + 86400000), commissionBps: 500, budgetPaise: 100000, invitedBy: ids.owner });
const circle = (await list(db, null)).items.find((c) => c.slug === "coimbatore");

test("pending organisation browses circles only, then joins after approval", async () => {
  assert.ok((await list(db, pendingOwner)).items.length >= 5);
  assert.equal((await list(db, pendingOwner)).items[0].canJoin, false);
  const seen = await view(db, pendingOwner, "coimbatore");
  assert.equal(seen.posts.length, 0);
  assert.equal(seen.canJoin, false);
  await assert.rejects(join(db, pendingOwner, circle.id), code("APPROVAL_PENDING"));
  await assert.rejects(addCirclePost(db, pendingOwner, circle.id, "discussion", "Hello"), code("APPROVAL_PENDING"));
  // Even a membership row left from before approval gives no posts, comments or votes.
  await db.insert(s.circleMembers).values({ circleId: circle.id, userId: pendingOwner });
  assert.equal((await view(db, pendingOwner, "coimbatore")).posts.length, 0);
  await join(db, ids.priya, circle.id);
  await addCirclePost(db, ids.priya, circle.id, "discussion", "Creator post");
  const [post] = (await view(db, ids.priya, "coimbatore")).posts;
  await assert.rejects(addComment(db, pendingOwner, post.id, "Reply"), code("APPROVAL_PENDING"));
  await assert.rejects(vote(db, pendingOwner, post.id, 1), code("APPROVAL_PENDING"));
  // Publishing is still gated while pending.
  const draft = await createCampaign(db, pendingOwner, pending.id, { title: "Pending launch", area: "RS Puram", spots: 1, deadline: "2027-02-01", minPaise: 100000, maxPaise: 200000, deliverables: "1 Reel", description: "A pending brand campaign with enough detail." });
  await assert.rejects(publishCampaign(db, pendingOwner, draft.id), code("AGENCY_NOT_VERIFIED"));
  await verifyAgency(db, admin, pending.id);
  assert.equal((await publishCampaign(db, pendingOwner, draft.id)).status, "published");
  assert.equal((await view(db, pendingOwner, "coimbatore")).posts.length, 1);
  await addCirclePost(db, pendingOwner, circle.id, "discussion", "Approved now");
});

test("PR is excluded from circles completely", async () => {
  await assert.rejects(list(db, prUser), code("CIRCLES_NOT_FOR_PR"));
  await assert.rejects(view(db, prUser, "coimbatore"), code("CIRCLES_NOT_FOR_PR"));
  await assert.rejects(join(db, prUser, circle.id), code("CIRCLES_NOT_FOR_PR"));
  await assert.rejects(addCirclePost(db, prUser, circle.id, "discussion", "Hello"), code("CIRCLES_NOT_FOR_PR"));
});

test("one account, one role", async () => {
  await assert.rejects(createAgency(db, ids.priya, "Creator Agency", "agency"), code("ROLE_TAKEN"));
  await assert.rejects(saveProfile(db, ids.owner, { name: "Owner", phone: "0000000003", area: "RS Puram", niche: "Food", followers: 1000, instagram: "owner.sample" }), code("ROLE_TAKEN"));
  await assert.rejects(createAgency(db, prUser, "PR Agency", "agency"), code("PR_ACCOUNT"));
  await assert.rejects(saveProfile(db, prUser, { name: "PR", phone: "0000000004", area: "RS Puram", niche: "Food", followers: 1000, instagram: "pr.sample" }), code("PR_ACCOUNT"));
  await assert.rejects(join(db, fresh, circle.id), code("APPROVAL_PENDING"));
});

test("proof is private: own slot only, admin-only view key, never in profile reads", async () => {
  const org = await createAgency(db, fresh, "Proof Brand", "brand");
  assert.equal(await proofSlot(db, fresh, org.id, "application/pdf"), proofKey(org.id, "pdf"));
  await assert.rejects(proofSlot(db, ids.priya, org.id, "application/pdf"), code("NOT_FOUND"));
  await assert.rejects(proofSlot(db, fresh, org.id, "text/html"), code("FORBIDDEN"));
  await assert.rejects(saveAgencyProfile(db, fresh, org.id, { about: "", website: "", proofFileKey: "creators/someone-else.jpg" }), code("FORBIDDEN"));
  await confirmProof(db, fresh, org.id, "application/pdf");
  const [row] = await db.select().from(s.agencies).where(eq(s.agencies.id, org.id));
  assert.equal(row.proofFileKey, proofKey(org.id, "pdf"));
  assert.ok(row.proofUploadedAt);
  const mine = await me(db, fresh);
  assert.equal(mine.agencies[0].proofUploaded, true);
  assert.ok(!JSON.stringify(mine).includes("proof/"));
  assert.equal(await adminProofKey(db, admin, org.id), proofKey(org.id, "pdf"));
  await assert.rejects(adminProofKey(db, fresh, org.id), code("FORBIDDEN"));
  await assert.rejects(adminProofKey(db, ids.priya, org.id), code("FORBIDDEN"));
  const replaced = await confirmProof(db, fresh, org.id, "image/png");
  assert.equal(replaced.removedKey, proofKey(org.id, "pdf"));
  const removed = await removeProof(db, fresh, org.id);
  assert.equal(removed.removedKey, proofKey(org.id, "png"));
  await assert.rejects(adminProofKey(db, admin, org.id), code("NOT_FOUND"));
});

test("approval flow: reject with reason, then approve", async () => {
  const [org] = await db.select().from(s.agencies).where(eq(s.agencies.id, pending.id));
  assert.equal(org.approvalStatus, "approved");
  await rejectAgency(db, admin, pending.id, "Proof is not readable.");
  const [rejected] = await db.select().from(s.agencies).where(eq(s.agencies.id, pending.id));
  assert.equal(rejected.approvalStatus, "rejected");
  assert.equal(rejected.rejectionReason, "Proof is not readable.");
  assert.equal(rejected.verifiedAt, null);
  await assert.rejects(join(db, pendingOwner, circle.id), code("APPROVAL_PENDING"));
  await verifyAgency(db, admin, pending.id);
  const [approved] = await db.select().from(s.agencies).where(eq(s.agencies.id, pending.id));
  assert.equal(approved.approvalStatus, "approved");
  assert.equal(approved.rejectionReason, null);
});
