import test from "node:test";
import assert from "node:assert";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { deleteAccount, exportAccount } from "../src/account.ts";
import { cancelInvoice, createInvoice, getInvoice, listInvoices } from "../src/invoices.ts";
import { kitStatus, publicKit, setKit } from "../src/kit.ts";
import { passport } from "../src/passport.ts";
import * as s from "../src/schema.ts";
import { ids, seed } from "../src/seed.ts";

const db = drizzle(new PGlite());
await migrate(db, { migrationsFolder: fileURLToPath(new URL("../migrations", import.meta.url)) });
await seed(db);
const code = (c) => (e) => e.code === c;
const { owner, priya, arun } = ids;

test("a stamp appears only when work is finished, and the rating stays hidden until the creator reviews", async () => {
  const [application] = await db.select().from(s.applications).where(eq(s.applications.id, ids.application));
  const creator = application.creatorId;
  await db.update(s.applications).set({ status: "Approved", quotePaise: 100000 }).where(eq(s.applications.id, application.id));
  assert.equal((await passport(db, creator, "creator")).summary.completed, 0);
  await db.update(s.applications).set({ status: "Paid" }).where(eq(s.applications.id, application.id));
  const [campaign] = await db.select().from(s.campaigns).where(eq(s.campaigns.id, application.campaignId));
  await db.insert(s.reviews).values({ applicationId: application.id, byAgency: true, agencyId: campaign.agencyId, creatorId: creator, authorId: owner, rating: 4 });
  const mine = await passport(db, creator, "creator");
  assert.equal(mine.summary.completed, 1);
  assert.equal(mine.summary.rating, null);
  // No payment date and no approval record: no figure, not 100%.
  assert.equal(mine.summary.onTimeOf, 0);
  assert.equal((await passport(db, creator, "agency")).summary.rating, 4);
  assert.equal((await passport(db, creator, "none")).summary.rating, null);
});

test("the media kit is off until turned on, and a new or removed link stops working", async () => {
  assert.equal((await kitStatus(db, priya)).code, null);
  const { code: first } = await setKit(db, priya, "on");
  assert.equal((await setKit(db, priya, "on")).code, first);
  const kit = await publicKit(db, first);
  assert.ok(!JSON.stringify(kit).includes("phone"));
  const { code: second } = await setKit(db, priya, "new");
  await assert.rejects(publicKit(db, first), code("NOT_FOUND"));
  await setKit(db, priya, "off");
  await assert.rejects(publicKit(db, second), code("NOT_FOUND"));
  await assert.rejects(setKit(db, priya, "new"), code("INVALID_TRANSITION"));
  await assert.rejects(setKit(db, owner, "on"), code("PROFILE_REQUIRED"));
});

test("invoices are numbered per creator, private, and need a GSTIN for GST", async () => {
  const fields = { billTo: "Sample Brand", description: "1 reel", amountPaise: 100000 };
  await assert.rejects(createInvoice(db, priya, { ...fields, gstBps: 1800 }), code("GSTIN_REQUIRED"));
  const one = await createInvoice(db, priya, fields);
  const two = await createInvoice(db, priya, { ...fields, gstin: "33ABCDE1234F1Z5", gstBps: 1800 });
  assert.deepEqual([one.number, two.number], [1, 2]);
  assert.deepEqual([two.gstPaise, two.totalPaise], [18000, 118000]);
  await assert.rejects(getInvoice(db, arun, one.id), code("NOT_FOUND"));
  await assert.rejects(cancelInvoice(db, arun, one.id), code("NOT_FOUND"));
  await cancelInvoice(db, priya, one.id);
  assert.ok((await getInvoice(db, priya, one.id)).cancelledAt);
  assert.equal((await createInvoice(db, priya, fields)).number, 3);
  assert.equal((await exportAccount(db, priya)).invoices.length, 3);
  await deleteAccount(db, priya);
  assert.equal((await db.select().from(s.invoices).where(eq(s.invoices.creatorId, priya))).length, 0);
  await assert.rejects(listInvoices(db, owner), code("PROFILE_REQUIRED"));
});
