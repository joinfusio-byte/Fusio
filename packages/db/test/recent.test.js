import test from "node:test";
import assert from "node:assert";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { closeAgency, exportAccount } from "../src/account.ts";
import { adminQueue, apply, createAgency, saveProfile, setLimit, ensureUser, getCampaign, liftSuspension, listAgencyCampaigns, myNotifications, publicProfile, reportCover, setImage, reportAgency, reportPhoto, createAgency, saveProfile, setLimit, suspendReported, resolveReport, saveAgencyProfile } from "../src/campaigns.ts";
import { addComment, addPost, join, removeComment, reportComment, room } from "../src/community.ts";
import * as s from "../src/schema.ts";
import { ids, seed } from "../src/seed.ts";
import { acceptInvite, createInvite, removeMember, team } from "../src/team.ts";

const db = drizzle(new PGlite());
await migrate(db, { migrationsFolder: fileURLToPath(new URL("../migrations", import.meta.url)) });
await seed(db);
const code = (c) => (e) => e.code === c;
const { owner, viewer, outsider, priya, arun, agency, campaign, application } = ids;

test("a reply is notified, reported and removed", async () => {
  await db.insert(s.platformAdmins).values({ userId: outsider });
  await join(db, arun, campaign);
  const post = await addPost(db, owner, campaign, "question", "Any questions?");
  await addComment(db, arun, post.id, "Spam reply");
  assert.ok((await myNotifications(db, owner)).items.some((n) => n.kind === "community.reply"));
  const [comment] = await db.select().from(s.communityComments);
  await assert.rejects(removeComment(db, arun, comment.id), code("FORBIDDEN"));
  await reportComment(db, priya, comment.id, "Spam");
  const [report] = (await adminQueue(db, outsider)).reports;
  assert.equal(report.kind, "reply");
  await resolveReport(db, outsider, report.id, true);
  assert.equal((await room(db, priya, campaign)).posts[0].replies.length, 0);
});

test("an invite works once and members can be removed", async () => {
  await assert.rejects(createInvite(db, viewer, agency, "member"), code("FORBIDDEN"));
  const { token } = await createInvite(db, owner, agency, "member");
  await assert.rejects(acceptInvite(db, outsider, token), code("ALREADY_IN_AGENCY"));
  await acceptInvite(db, arun, token);
  await assert.rejects(acceptInvite(db, priya, token), code("INVITE_INVALID"));
  assert.equal((await team(db, owner, agency)).items.length, 3);
  await removeMember(db, owner, agency, arun);
  assert.equal((await team(db, owner, agency)).items.length, 2);
});

test("the export holds only the person's own records", async () => {
  const copy = await exportAccount(db, priya);
  assert.deepEqual(copy.applications.map((a) => a.id), [application]);
  assert.equal(copy.replies.length, 0);
});

// These three need the agency to still have members, so they run before it is closed.
test("agency campaigns carry dashboard counts", async () => {
  const { items } = await listAgencyCampaigns(db, owner, agency);
  assert.ok(items.length && items.every((c) => [c.waiting, c.filled, c.toReview, c.toPay].every(Number.isInteger)));
});

test("an owner sets the agency profile and others cannot", async () => {
  await saveAgencyProfile(db, owner, agency, { about: "We run food campaigns", website: "" });
  assert.equal((await getCampaign(db, priya, campaign)).agencyAbout, "We run food campaigns");
  await assert.rejects(saveAgencyProfile(db, viewer, agency, { about: "", website: "" }), code("FORBIDDEN"));
});

test("a reported agency profile can be cleared", async () => {
  await assert.rejects(reportAgency(db, owner, agency, "Spam"), code("FORBIDDEN"));
  await reportAgency(db, priya, agency, "Spam");
  const report = (await adminQueue(db, outsider)).reports.find((r) => r.kind === "agency profile");
  await assert.rejects(suspendReported(db, outsider, report.id), code("FORBIDDEN"));
  await resolveReport(db, outsider, report.id, true);
  assert.equal((await getCampaign(db, priya, campaign)).agencyAbout, "");
});

test("an agency member reports a creator photo and an admin removes it", async () => {
  await db.update(s.creatorProfiles).set({ photoAt: new Date() }).where(eq(s.creatorProfiles.userId, priya));
  await assert.rejects(reportPhoto(db, outsider, application, "Spam"), code("NOT_FOUND"));
  await reportPhoto(db, viewer, application, "Spam");
  const report = (await adminQueue(db, outsider)).reports.find((r) => r.kind === "creator photo");
  assert.ok(report.imageKey);
  assert.deepEqual((await resolveReport(db, outsider, report.id, true)).removedKeys, [`creators/${priya}.jpg`]);
  const [profile] = await db.select().from(s.creatorProfiles).where(eq(s.creatorProfiles.userId, priya));
  assert.equal(profile.photoAt, null);
});

test("covers and logos are changed by the agency, reported by others and removed", async () => {
  await assert.rejects(setImage(db, viewer, "cover", campaign, true), code("FORBIDDEN"));
  await assert.rejects(setImage(db, outsider, "logo", agency, true), code("NOT_FOUND"));
  await setImage(db, owner, "cover", campaign, true);
  await assert.rejects(reportCover(db, owner, campaign, "Spam"), code("FORBIDDEN"));
  await reportCover(db, priya, campaign, "Spam");
  const cover = (await adminQueue(db, outsider)).reports.find((r) => r.kind === "campaign cover");
  await assert.rejects(suspendReported(db, outsider, cover.id), code("FORBIDDEN"));
  assert.deepEqual((await resolveReport(db, outsider, cover.id, true)).removedKeys, [`campaigns/${campaign}.jpg`]);
  assert.equal((await getCampaign(db, priya, campaign)).coverAt, null);
  await setImage(db, owner, "logo", agency, true);
  await reportAgency(db, priya, agency, "Spam");
  const logo = (await adminQueue(db, outsider)).reports.find((r) => r.kind === "agency profile");
  assert.ok(logo.imageKey);
  await resolveReport(db, outsider, logo.id, true);
  assert.equal((await getCampaign(db, priya, campaign)).logoAt, null);
});

test("creator profiles open to verified agencies and the creator, without contact details", async () => {
  const seen = await publicProfile(db, viewer, priya);
  assert.equal(seen.phone, undefined);
  assert.equal(seen.reelPaise, undefined);
  assert.equal(typeof seen.reviews, "number");
  assert.equal((await publicProfile(db, priya, priya)).reviews, undefined);
  await assert.rejects(publicProfile(db, arun, priya), code("NOT_FOUND"));
});

test("engagement numbers reach agencies and stay optional", async () => {
  assert.equal((await publicProfile(db, viewer, priya)).engagementRate, null);
  await db.update(s.creatorProfiles).set({ avgViews: 1200, engagementRate: 4.5 }).where(eq(s.creatorProfiles.userId, priya));
  const seen = await publicProfile(db, viewer, priya);
  assert.deepEqual([seen.avgViews, seen.engagementRate], [1200, 4.5]);
});

test("closing an agency waits for payment, then ends open work", async () => {
  const status = (id) => db.select().from(s.applications).where(eq(s.applications.id, id)).then(([a]) => a.status);
  const set = (value) => db.update(s.applications).set({ status: value }).where(eq(s.applications.id, application));
  const { token } = await createInvite(db, owner, agency, "member");
  await assert.rejects(closeAgency(db, viewer, agency), code("FORBIDDEN"));
  await set("Approved");
  await assert.rejects(closeAgency(db, owner, agency), code("AGENCY_UNPAID"));
  await set("Selected");
  await closeAgency(db, owner, agency);
  assert.equal(await status(application), "Cancelled");
  assert.equal(await status(ids.arunApplication), "Rejected");
  const [closed] = await db.select().from(s.campaigns).where(eq(s.campaigns.id, campaign));
  assert.equal(closed.status, "closed");
  await assert.rejects(acceptInvite(db, priya, token), code("INVITE_INVALID"));
});

test("an admin can suspend the author of reported content and lift it", async () => {
  const [post] = await db.insert(s.communityPosts).values({ campaignId: campaign, authorId: priya, type: "discussion", body: "Spam" }).returning();
  const [report] = await db.insert(s.reports).values({ reporterId: arun, postId: post.id, reason: "Spam" }).returning();
  await assert.rejects(suspendReported(db, arun, report.id), code("FORBIDDEN"));
  await suspendReported(db, outsider, report.id);
  assert.equal(await ensureUser(db, priya, "Priya"), "suspended");
  await liftSuspension(db, outsider, priya);
  assert.equal(await ensureUser(db, priya, "Priya"), true);
});

test("campaign terms must be accepted before applying", async () => {
  const [open] = await db.insert(s.campaigns).values({ agencyId: ids.other, title: "Terms", area: "RS Puram", minPaise: 1, maxPaise: 2, spots: 1, deadline: "2099-01-01", status: "published", payWithinDays: 7 }).returning();
  await assert.rejects(apply(db, priya, open.id, 100), code("TERMS_REQUIRED"));
  const made = await apply(db, priya, open.id, 100, undefined, { deliveryDays: 5, acceptedTerms: true });
  assert.ok(made.termsAcceptedAt);
  assert.equal(made.deliveryDays, 5);
});

test("campaign totals cover everyone, not only the reader", async () => {
  const seen = await getCampaign(db, priya, campaign);
  assert.equal(seen.applicants, 2);
  assert.equal(seen.agencyPaid, 0);
});

test("notifications are read a page at a time", async () => {
  const note = { userId: priya, kind: "application.Selected", entityId: application };
  await db.insert(s.notifications).values([note, note]);
  const all = (await myNotifications(db, priya)).items;
  const first = await myNotifications(db, priya, { limit: 1 });
  assert.equal(first.items[0].id, all[0].id);
  assert.equal(first.nextCursor, all[0].id);
  assert.equal((await myNotifications(db, priya, { limit: 1, cursor: first.nextCursor })).items[0].id, all[1].id);
});

test("admin sees recent activity", async () => {
  const { activity } = await adminQueue(db, outsider);
  assert.ok(activity.some((a) => a.action === "report.content_removed" && a.actorName));
  await assert.rejects(adminQueue(db, priya), code("FORBIDDEN"));
});

test("the launch limits stop new creators and agencies only", async () => {
  const newcomer = "00000000-0000-4000-8000-000000000999";
  await ensureUser(db, newcomer, "Newcomer");
  await db.insert(s.platformAdmins).values({ userId: outsider }).onConflictDoNothing();
  const profile = { name: "Newcomer", phone: "9876543210", area: "RS Puram", niche: "Food", followers: 1000 };
  await assert.rejects(setLimit(db, newcomer, "creator", 9), code("FORBIDDEN"));
  await setLimit(db, outsider, "creator", 0);
  await setLimit(db, outsider, "agency", 0);
  await assert.rejects(saveProfile(db, newcomer, profile), code("PLACES_FULL"));
  await assert.rejects(createAgency(db, newcomer, "Late agency"), code("PLACES_FULL"));
  // An existing creator can still save.
  await saveProfile(db, priya, { ...profile, name: "Priya" });
  await setLimit(db, outsider, "creator", 50);
  await setLimit(db, outsider, "agency", 50);
  await saveProfile(db, newcomer, profile);
  await createAgency(db, newcomer, "Late agency");
});

test("places are limited, and people already in are not affected", async () => {
  const fresh = "00000000-0000-4000-8000-000000000999";
  await ensureUser(db, fresh, "Fresh");
  await db.insert(s.platformAdmins).values({ userId: outsider }).onConflictDoNothing();
  const profile = { name: "Fresh", phone: "9876543210", area: "RS Puram", niche: "Food", followers: 100 };
  await assert.rejects(setLimit(db, fresh, "creator", 100), code("FORBIDDEN"));
  await setLimit(db, outsider, "creator", 0);
  await setLimit(db, outsider, "agency", 0);
  await assert.rejects(saveProfile(db, fresh, profile), code("PLACES_FULL"));
  await assert.rejects(createAgency(db, fresh, "New agency"), code("PLACES_FULL"));
  await saveProfile(db, priya, { ...profile, name: "Priya" });
  await setLimit(db, outsider, "creator", 50);
  await setLimit(db, outsider, "agency", 50);
  await saveProfile(db, fresh, profile);
  await createAgency(db, fresh, "New agency");
});
