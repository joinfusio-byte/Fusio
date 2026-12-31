import test from "node:test";
import assert from "node:assert";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { apply, getCampaign, listCampaigns } from "../src/campaigns.ts";
import { view as circleView } from "../src/circles.ts";
import * as prRole from "../src/pr-role.ts";
import * as s from "../src/schema.ts";
import { ids, seed } from "../src/seed.ts";

const db = drizzle(new PGlite());
await migrate(db, { migrationsFolder: fileURLToPath(new URL("../migrations", import.meta.url)) });
await seed(db);
const code = (c) => (e) => e.code === c;
const { owner, outsider, priya, arun, agency } = ids;
const admin = "00000000-0000-4000-8000-000000000911";
const meena = "00000000-0000-4000-8000-000000000912";
const circle = "00000000-0000-4000-8000-000000000913";
const otherCircle = "00000000-0000-4000-8000-000000000914";
await db.insert(s.users).values([{ id: admin, name: "Admin" }, { id: meena, name: "Meena" }]);
await db.insert(s.platformAdmins).values({ userId: admin });
await db.insert(s.creatorProfiles).values({ userId: meena, area: "Saibaba Colony", niche: "Beauty", followers: 8300, instagram: "meena.sample", igVerified: "meena.sample" });
await db.insert(s.circles).values([
  { id: circle, slug: "foodies", name: "#foodies", description: "Food creators" },
  { id: otherCircle, slug: "travel", name: "#travel", description: "Travel creators" },
]);
// Priya (the PR-to-be) and Arun are in #foodies. Meena is not.
await db.insert(s.circleMembers).values([{ circleId: circle, userId: priya }, { circleId: circle, userId: arun }]);

const request = { justification: "I run creator shortlists for local brands.", agenciesWorked: "ABC Influencer Agency, Kovai Social", whatsapp: "9000000001" };
const campaignFields = {
  title: "Circle cafe launch", area: "RS Puram", minPaise: 100000, maxPaise: 500000, spots: 3,
  deadline: "2099-01-01", description: "A complete test campaign description.", deliverables: "1 reel",
};

test("only a creator requests, only an admin reviews, rejection needs a reason", async () => {
  assert.equal((await prRole.myStatus(db, priya)).status, "none");
  await assert.rejects(prRole.requestRole(db, owner, request), code("PROFILE_REQUIRED"));
  await prRole.requestRole(db, priya, request);
  assert.equal((await prRole.myStatus(db, priya)).status, "pending");
  await assert.rejects(prRole.createPrCampaign(db, priya, { ...campaignFields, circleId: circle }), code("PR_NOT_APPROVED"));
  await assert.rejects(prRole.adminList(db, priya), code("FORBIDDEN"));
  assert.equal((await prRole.adminList(db, admin)).items[0].creator.instagram, "priya.sample");
  await assert.rejects(prRole.adminReview(db, admin, priya, "rejected"), code("REASON_REQUIRED"));
  await assert.rejects(prRole.adminReview(db, owner, priya, "approved"), code("FORBIDDEN"));
  await prRole.adminReview(db, admin, priya, "rejected", "Add more proof of agency work.");
  const rejected = await prRole.myStatus(db, priya);
  assert.equal(rejected.status, "rejected");
  assert.equal(rejected.profile.reviewReason, "Add more proof of agency work.");
  await prRole.requestRole(db, priya, { ...request, agenciesWorked: "ABC Influencer Agency (2 years), Kovai Social" });
  await prRole.adminReview(db, admin, priya, "approved");
  assert.equal((await prRole.myStatus(db, priya)).isApprovedPr, true);
  await assert.rejects(prRole.requestRole(db, priya, request), code("INVALID_TRANSITION"));
});

let campaignId;
test("PR campaigns are circle-only: required circle, no Discover, members only", async () => {
  await assert.rejects(prRole.createPrCampaign(db, priya, campaignFields), code("CIRCLE_REQUIRED"));
  await assert.rejects(prRole.createPrCampaign(db, priya, { ...campaignFields, circleId: otherCircle }), code("FORBIDDEN"));
  await assert.rejects(prRole.createPrCampaign(db, arun, { ...campaignFields, circleId: circle }), code("PR_NOT_APPROVED"));
  const made = await prRole.createPrCampaign(db, priya, { ...campaignFields, circleId: circle });
  campaignId = made.id;
  assert.equal(made.agencyId, null);
  assert.equal(made.prOwnerId, priya);
  assert.equal(made.visibility, "circle");
  assert.equal(made.circleId, circle);
  await prRole.publishPrCampaign(db, priya, campaignId);

  // Discover/home/search never lists it, for anyone.
  const discover = await listCampaigns(db, { limit: 50 });
  assert.ok(!discover.items.some((c) => c.id === campaignId));
  // Non-members and signed-out visitors get the missing-record answer.
  await assert.rejects(getCampaign(db, meena, campaignId), code("NOT_FOUND"));
  await assert.rejects(getCampaign(db, null, campaignId), code("NOT_FOUND"));
  await assert.rejects(apply(db, meena, campaignId, 200000), code("NOT_FOUND"));
  assert.ok(!(await circleView(db, meena, "foodies")).campaignIds.includes(campaignId));
  // Circle members see it in the circle, open it and apply. The PR can apply too.
  assert.ok((await circleView(db, arun, "foodies")).campaignIds.includes(campaignId));
  assert.equal((await getCampaign(db, arun, campaignId)).visibility, "circle");
  await apply(db, arun, campaignId, 200000);
  await apply(db, priya, campaignId, 150000);
  const applicants = await prRole.prApplicants(db, priya, campaignId);
  assert.equal(applicants.items.length, 2);
  const arunApp = applicants.items.find((a) => a.creatorId === arun);
  await prRole.prApplicationStatus(db, priya, campaignId, arunApp.id, "Shortlisted");
  await prRole.prApplicationStatus(db, priya, campaignId, arunApp.id, "Selected");
  await assert.rejects(prRole.listPrCampaigns(db, arun), code("PR_NOT_APPROVED"));
  await assert.rejects(prRole.getPrCampaign(db, arun, campaignId), code("PR_NOT_APPROVED"));
});

test("shortlist consent gates payment details in the agency view and CSV", async () => {
  const list = await prRole.createShortlist(db, priya, {
    title: "Cafe shortlist", campaignId, agencyId: agency, commissionPayer: "creator", commissionBps: 1000,
  });
  const arunRow = await prRole.addShortlistRow(db, priya, list.id, { creatorId: arun, quotePaise: 200000 });
  const meenaRow = await prRole.addShortlistRow(db, priya, list.id, { creatorId: meena, quotePaise: 100000 });
  await assert.rejects(prRole.addShortlistRow(db, priya, list.id, { creatorId: arun }), code("DUPLICATE_ROW"));

  await prRole.requestConsent(db, priya, list.id, arunRow.id);
  await prRole.requestConsent(db, priya, list.id, meenaRow.id);
  // Only the creator decides their own consent.
  await assert.rejects(prRole.decideConsent(db, priya, arunRow.id, "approved", "priya@upi"), code("NOT_FOUND"));
  await assert.rejects(prRole.decideConsent(db, arun, arunRow.id, "approved"), code("REASON_REQUIRED"));
  await prRole.decideConsent(db, arun, arunRow.id, "approved", "arun@okbank");
  await prRole.decideConsent(db, meena, meenaRow.id, "declined");
  assert.equal((await prRole.myConsents(db, arun)).items[0].status, "approved");

  // Agencies see nothing until the list is sent to them.
  assert.deepEqual((await prRole.agencyShortlists(db, owner)).items, []);
  await assert.rejects(prRole.agencyShortlist(db, owner, list.id), code("NOT_FOUND"));
  const sent = await prRole.sendShortlist(db, priya, list.id);
  assert.equal(sent.withheldPaymentDetails, 1);
  assert.deepEqual(
    [sent.summary.quotesPaise, sent.summary.commissionPaise, sent.summary.creatorPaysPaise, sent.summary.creatorsReceivePaise],
    [300000, 30000, 30000, 270000],
  );
  const seen = await prRole.agencyShortlist(db, owner, list.id);
  assert.equal(seen.rows.find((r) => r.creatorId === arun).paymentDetails, "arun@okbank");
  assert.equal(seen.rows.find((r) => r.creatorId === meena).paymentDetails, null);
  await assert.rejects(prRole.agencyShortlist(db, outsider, list.id), code("NOT_FOUND"));

  const exported = await prRole.exportShortlistCsv(db, priya, list.id);
  assert.ok(exported.csv.includes("arun@okbank"));
  assert.equal(exported.withheldPaymentDetails, 1);
});

test("outside agency on WhatsApp, brand-paid flat commission, totals", async () => {
  const list = await prRole.createShortlist(db, priya, {
    title: "Outside list", externalAgencyName: "Outside Agency", externalWhatsapp: "9000000002",
    commissionPayer: "brand", commissionAmountPaise: 50000,
  });
  await prRole.addShortlistRow(db, priya, list.id, { creatorId: arun, quotePaise: 300000 });
  const sent = await prRole.sendShortlist(db, priya, list.id);
  assert.equal(sent.summary.brandPaysPaise, 50000);
  assert.equal(sent.summary.agencyTotalPaise, 350000);
  assert.equal(sent.summary.creatorsReceivePaise, 300000);
  const exported = await prRole.exportShortlistCsv(db, priya, list.id);
  assert.equal(exported.externalWhatsapp, "9000000002");
  assert.ok(!exported.csv.includes("@okbank")); // no consent on this list, no payment details
  const totals = await prRole.commissionTotals(db, priya);
  assert.equal(totals.totals.commissionPaise, 80000);
  assert.equal(totals.totals.creatorPaysPaise, 30000);
  assert.equal(totals.totals.brandPaysPaise, 50000);
});

test("a requote resets consent; sending needs an agency", async () => {
  const list = await prRole.createShortlist(db, priya, { title: "No agency yet" });
  const row = await prRole.addShortlistRow(db, priya, list.id, { creatorId: arun, quotePaise: 100000 });
  await assert.rejects(prRole.sendShortlist(db, priya, list.id), code("SHORTLIST_AGENCY_REQUIRED"));
  await prRole.requestConsent(db, priya, list.id, row.id);
  await prRole.decideConsent(db, arun, row.id, "approved", "arun@okbank");
  const updated = await prRole.updateShortlistRow(db, priya, list.id, row.id, { quotePaise: 120000 });
  assert.equal(updated.consentReset, true);
  const after = await prRole.getShortlist(db, priya, list.id);
  assert.equal(after.rows[0].consentStatus, "not_requested");
  assert.equal(after.rows[0].paymentDetails, null);
});
