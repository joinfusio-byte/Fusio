import test from "node:test";
import assert from "node:assert";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { eq } from "drizzle-orm";
import { createAgency } from "../src/campaigns.ts";
import { agencyFinance, brandGrowth, cancelAgencyInvoice, createAgencyInvoice, listAgencyInvoices, markAgencyInvoicePaid } from "../src/finance.ts";
import * as s from "../src/schema.ts";
import { ids, seed } from "../src/seed.ts";

const db = drizzle(new PGlite());
await migrate(db, { migrationsFolder: fileURLToPath(new URL("../migrations", import.meta.url)) });
await seed(db);
const code = (c) => (e) => e.code === c;
const brandOwner = "00000000-0000-4000-8000-000000000301";
await db.insert(s.users).values({ id: brandOwner, name: "Brand Owner" });
const brand = await createAgency(db, brandOwner, "Money Brand", "brand");
// The seeded agency runs this campaign for the brand. Priya is Selected at Rs 4,000.
await db.update(s.campaigns).set({ brandId: brand.id, assignedAgencyId: ids.agency, assignmentStatus: "accepted", brandBudgetPaise: 900000 }).where(eq(s.campaigns.id, ids.campaign));
const [assignment] = await db.insert(s.prAssignments).values({ campaignId: ids.campaign, tokenHash: "finance-test", expiresAt: new Date(Date.now() + 86_400_000), commissionBps: 1000, budgetPaise: 1000000, invitedBy: ids.owner }).returning();
assert.ok(assignment);
await db.insert(s.prRows).values({ campaignId: ids.campaign, creatorId: ids.priya, instagram: "priya.sample", name: "Priya", quotePaise: 400000, decision: "approved", addedBy: ids.owner });

let invoice;
test("agency invoice numbering, GST and permissions", async () => {
  await assert.rejects(createAgencyInvoice(db, ids.owner, { brandId: brand.id, campaignId: ids.campaign, description: "Launch", amountPaise: 900000, gstBps: 1800 }), code("GSTIN_REQUIRED"));
  await assert.rejects(createAgencyInvoice(db, ids.owner, { brandId: ids.other, description: "Wrong kind", amountPaise: 1000 }), code("NOT_FOUND"));
  await assert.rejects(createAgencyInvoice(db, ids.viewer, { brandId: brand.id, description: "Viewer", amountPaise: 1000 }), code("FORBIDDEN"));
  invoice = await createAgencyInvoice(db, ids.owner, { brandId: brand.id, campaignId: ids.campaign, description: "Restaurant launch campaign", amountPaise: 900000, gstin: "33ABCDE1234F1Z5", gstBps: 1800 });
  assert.equal(invoice.number, 1);
  assert.equal(invoice.gstPaise, 162000);
  assert.equal(invoice.totalPaise, 1062000);
  assert.equal(invoice.billTo, "Money Brand");
  assert.equal(invoice.status, "pending");
  const second = await createAgencyInvoice(db, ids.owner, { brandId: brand.id, description: "Extra work", amountPaise: 50000 });
  assert.equal(second.number, 2);
  await cancelAgencyInvoice(db, ids.owner, second.id);
  const list = await listAgencyInvoices(db, ids.owner);
  assert.equal(list.items.length, 2);
  assert.equal(list.items.find((i) => i.id === second.id).status, "cancelled");
  assert.equal(list.campaigns[0].brandBudgetPaise, 900000);
  await assert.rejects(agencyFinance(db, ids.viewer), code("FORBIDDEN"));
  await assert.rejects(listAgencyInvoices(db, ids.outsider, ids.agency), code("NOT_FOUND"));
});

test("brand growth hides margin and never invents views", async () => {
  const growth = await brandGrowth(db, brandOwner);
  assert.equal(growth.investmentPaise, 1062000);
  assert.equal(growth.campaigns, 1);
  assert.equal(growth.posts, 0);
  assert.equal(growth.creators, 1);
  assert.equal(growth.costPerPostPaise, null);
  assert.equal(growth.views, null);
  assert.equal(growth.costPerViewPaise, null);
  const text = JSON.stringify(growth);
  for (const hidden of ["profit", "creatorPaid", "prEarned", "400000", "900000"]) assert.ok(!text.includes(hidden), hidden);
  await assert.rejects(brandGrowth(db, ids.owner), code("NOT_FOUND"));
});

test("profit, pending and monthly use paid creator and earned PR only", async () => {
  let finance = await agencyFinance(db, ids.owner);
  assert.equal(finance.brandTotalPaise, 900000);
  assert.equal(finance.pendingInPaise, 1062000);
  assert.equal(finance.creatorCommittedPaise, 400000);
  assert.equal(finance.creatorPaidPaise, 0);
  assert.equal(finance.prExpectedPaise, 40000);
  assert.equal(finance.prEarnedPaise, 0);
  assert.equal(finance.profitPaise, 900000);
  assert.equal(finance.pendingOutPaise, 440000);

  await db.update(s.applications).set({ status: "Paid", postedAt: new Date(), verifiedAt: new Date() }).where(eq(s.applications.id, ids.application));
  await db.insert(s.payments).values({ applicationId: ids.application, amountPaise: 400000, markedBy: ids.owner });
  finance = await agencyFinance(db, ids.owner);
  assert.equal(finance.creatorPaidPaise, 400000);
  assert.equal(finance.prEarnedPaise, 40000);
  assert.equal(finance.profitPaise, 460000);
  assert.equal(finance.pendingOutPaise, 0);
  assert.equal(finance.monthly.length, 6);
  assert.equal(finance.monthly.at(-1).profitPaise, 460000);

  const growth = await brandGrowth(db, brandOwner);
  assert.equal(growth.posts, 1);
  assert.equal(growth.costPerPostPaise, 1062000);

  const paid = await markAgencyInvoicePaid(db, ids.owner, invoice.id);
  assert.equal(paid.status, "paid");
  assert.equal((await agencyFinance(db, ids.owner)).pendingInPaise, 0);
  await assert.rejects(cancelAgencyInvoice(db, ids.owner, invoice.id), code("INVALID_TRANSITION"));
});
