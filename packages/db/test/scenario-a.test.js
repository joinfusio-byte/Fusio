import test from "node:test";
import assert from "node:assert";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { eq } from "drizzle-orm";
import { apply, assignAgency, createAgency, createCampaign, listCampaigns, pauseCampaign, publishCampaign, verifyAgency } from "../src/campaigns.ts";
import { accept, invite, setPr } from "../src/pr.ts";
import { agencyFinance, cancelAgencyInvoice, createAgencyInvoice, markAgencyInvoicePaid } from "../src/finance.ts";
import * as s from "../src/schema.ts";
import { ids, seed } from "../src/seed.ts";

const db = drizzle(new PGlite());
await migrate(db, { migrationsFolder: fileURLToPath(new URL("../migrations", import.meta.url)) });
await seed(db);
const anyCode = (e) => typeof e.code === "string";
const guest = "00000000-0000-4000-8000-000000000301";
const brandOwner = "00000000-0000-4000-8000-000000000302";
const prUser = "00000000-0000-4000-8000-000000000303";
await db.insert(s.users).values([{ id: guest, name: "Guest No Role" }, { id: brandOwner, name: "Brand Owner" }, { id: prUser, name: "PR User" }]);
const fields = { title: "Scenario campaign", area: "RS Puram", minPaise: 100000, maxPaise: 200000, spots: 2, deadline: "2027-03-01", category: "Food", deliverables: "1 Reel", description: "A scenario campaign with enough detail to publish." };

test("guest/no-role can browse published but cannot apply or create", async () => {
  const list = await listCampaigns(db, { limit: 50 });
  assert.ok(list.items.some((c) => c.id === ids.campaign));
  assert.ok(!list.items.some((c) => c.id === ids.draft));
  await assert.rejects(apply(db, guest, ids.campaign, 100000), anyCode);
  await assert.rejects(createCampaign(db, guest, ids.agency, fields), anyCode);
});

test("non-admin cannot approve; pending agency cannot be assigned", async () => {
  const brand = await createAgency(db, brandOwner, "Scenario Brand", "brand");
  await assert.rejects(verifyAgency(db, brandOwner, brand.id), anyCode);
  await db.update(s.agencies).set({ approvalStatus: "approved", verifiedAt: new Date() }).where(eq(s.agencies.id, brand.id));
  const pendingOwner = "00000000-0000-4000-8000-000000000304";
  await db.insert(s.users).values({ id: pendingOwner, name: "Pending Agency Owner" });
  const pending = await createAgency(db, pendingOwner, "Pending Agency", "agency");
  const campaign = await createCampaign(db, brandOwner, brand.id, fields);
  await assert.rejects(assignAgency(db, brandOwner, campaign.id, pending.id, 500000), anyCode);
});

test("apply blocked on paused campaign and outside follower range", async () => {
  const c = await createCampaign(db, ids.owner, ids.agency, { ...fields, title: "Paused scenario", minFollowers: 50000 });
  await publishCampaign(db, ids.owner, c.id);
  await assert.rejects(apply(db, ids.priya, c.id, 150000), anyCode);
  await db.update(s.campaigns).set({ minFollowers: 0 }).where(eq(s.campaigns.id, c.id));
  await pauseCampaign(db, ids.owner, c.id);
  await assert.rejects(apply(db, ids.priya, c.id, 150000), anyCode);
});

test("PR invite is single-use", async () => {
  await setPr(db, ids.owner, ids.campaign, true);
  const { token } = await invite(db, ids.owner, ids.campaign, { commissionBps: 1000, budgetPaise: 1000000 });
  await accept(db, prUser, token);
  const second = "00000000-0000-4000-8000-000000000305";
  await db.insert(s.users).values({ id: second, name: "Second PR" });
  await assert.rejects(accept(db, second, token), anyCode);
});

test("viewer member cannot read finance or invoice; paid invoice cannot cancel", async () => {
  await assert.rejects(agencyFinance(db, ids.viewer, ids.agency), anyCode);
  const brand = await createAgency(db, "00000000-0000-4000-8000-000000000306", "Invoice Brand", "brand").catch(() => null);
  assert.ok(brand === null || brand.id);
  const [b] = await db.select().from(s.agencies).where(eq(s.agencies.kind, "brand"));
  await db.update(s.campaigns).set({ brandId: b.id, assignedAgencyId: ids.agency, assignmentStatus: "accepted" }).where(eq(s.campaigns.id, ids.campaign));
  const inv = await createAgencyInvoice(db, ids.owner, { agencyId: ids.agency, brandId: b.id, campaignId: ids.campaign, billTo: b.name, description: "Scenario invoice", amountPaise: 900000 });
  await markAgencyInvoicePaid(db, ids.owner, inv.id);
  await assert.rejects(cancelAgencyInvoice(db, ids.owner, inv.id), anyCode);
});
