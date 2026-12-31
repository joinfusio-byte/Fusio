import test from "node:test";
import assert from "node:assert";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { apply, createCampaign, createAgency, publishCampaign, updateDraft } from "../src/campaigns.ts";
import { accept, addRow, cell, confirm, exportCsv, invite, removePr, removeRow, review, send, setPr, sheet, updateRow } from "../src/pr.ts";
import * as s from "../src/schema.ts";
import { ids, seed } from "../src/seed.ts";

const db = drizzle(new PGlite());
await migrate(db, { migrationsFolder: fileURLToPath(new URL("../migrations", import.meta.url)) });
await seed(db);
const code = (c) => (e) => e.code === c;
const { owner, viewer, outsider, priya, arun, agency } = ids;
const pr = "00000000-0000-4000-8000-000000000901";
await db.insert(s.users).values({ id: pr, name: "Sample PR" });
const base = { description: "A complete test campaign description.", deliverables: "1 reel", title: "PR test", area: "RS Puram", spots: 2, deadline: "2099-01-01", minPaise: 100000, maxPaise: 500000 };
const terms = { commissionBps: 1000, budgetPaise: 2000000 };
const campaign = await createCampaign(db, owner, agency, base);
const at = campaign.id;
const statusOf = async (creator) => (await db.select().from(s.applications).where(eq(s.applications.creatorId, creator))).find((a) => a.campaignId === at)?.status;

test("PR is off by default and only the right people act", async () => {
  assert.equal(campaign.prOn, false);
  await assert.rejects(invite(db, owner, at, terms), code("PR_OFF"));
  await assert.rejects(setPr(db, viewer, at, true), code("FORBIDDEN"));
  await assert.rejects(setPr(db, outsider, at, true), code("NOT_FOUND"));
  await updateDraft(db, owner, at, { prOn: true });
  const { token } = await invite(db, owner, at, terms);
  await assert.rejects(sheet(db, pr, at), code("NOT_FOUND"));
  await assert.rejects(accept(db, priya, token), code("PR_OWN_ACCOUNT"));
  await accept(db, pr, token);
  await assert.rejects(accept(db, pr, token), code("INVITE_INVALID"));
  await assert.rejects(createAgency(db, pr, "Second role"), code("PR_ACCOUNT"));
  await assert.rejects(addRow(db, owner, at, { instagram: "someone" }), code("FORBIDDEN"));
});

test("rows, approval, totals and confirm", async () => {
  await publishCampaign(db, owner, at);
  const linked = await addRow(db, pr, at, { instagram: "Priya.Sample", creatorId: priya, quotePaise: 300000 });
  const waiting = await addRow(db, pr, at, { instagram: "arun.sample", creatorId: arun, quotePaise: 200000 });
  const outside = await addRow(db, pr, at, { instagram: "not.on.fusio", name: "Outside", quotePaise: 100000 });
  await assert.rejects(addRow(db, pr, at, { instagram: "PRIYA.SAMPLE" }), code("DUPLICATE_ROW"));
  await assert.rejects(review(db, owner, at, linked.id, { decision: "approved", quotePaise: 300000 }), code("INVALID_TRANSITION"));
  await send(db, pr, at);
  await assert.rejects(send(db, pr, at), code("NOTHING_TO_SEND"));
  await assert.rejects(review(db, viewer, at, linked.id, { decision: "approved", quotePaise: 300000 }), code("FORBIDDEN"));
  await assert.rejects(review(db, owner, at, linked.id, { decision: "approved", quotePaise: 1 }), code("PRICE_CHANGED"));
  for (const [row, quotePaise] of [[linked, 300000], [waiting, 200000], [outside, 100000]]) await review(db, owner, at, row.id, { decision: "approved", quotePaise });
  assert.deepEqual((await sheet(db, owner, at)).totals, { count: 3, approved: 3, quotesPaise: 600000, commissionPaise: 60000, expectedCommissionPaise: 60000, earnedCommissionPaise: 0, totalPaise: 660000 });

  await apply(db, priya, at, 300000);
  await apply(db, arun, at, 250000);
  assert.deepEqual(await confirm(db, owner, at), { selected: 1, waiting: 0, needsJoin: 1, priceChanged: 1 });
  assert.equal(await statusOf(priya), "Selected");
  assert.equal(await statusOf(arun), "Applied");
  await assert.rejects(updateRow(db, pr, at, linked.id, { notes: "late" }), code("ROW_LOCKED"));
  await assert.rejects(removeRow(db, pr, at, linked.id), code("ROW_LOCKED"));

  await review(db, owner, at, waiting.id, { decision: "approved", quotePaise: 250000 });
  assert.equal((await confirm(db, owner, at)).selected, 1);
  assert.equal(await statusOf(arun), "Selected");

  await updateRow(db, pr, at, outside.id, { quotePaise: 150000 });
  assert.equal((await sheet(db, pr, at)).rows.find((r) => r.id === outside.id).state, "draft");
});

test("confirm never goes past the spots", async () => {
  const one = await createCampaign(db, owner, agency, { ...base, title: "One spot", spots: 1, prOn: true });
  await publishCampaign(db, owner, one.id);
  await accept(db, pr, (await invite(db, owner, one.id, terms)).token);
  for (const [creatorId, instagram] of [[priya, "priya.sample"], [arun, "arun.sample"]]) await addRow(db, pr, one.id, { creatorId, instagram, quotePaise: 100000 });
  await send(db, pr, one.id);
  for (const r of (await sheet(db, owner, one.id)).rows) await review(db, owner, one.id, r.id, { decision: "approved", quotePaise: 100000 });
  await apply(db, priya, one.id, 100000);
  await apply(db, arun, one.id, 100000);
  await assert.rejects(confirm(db, owner, one.id), code("NO_SPOTS"));
});

test("export is safe for Excel and a removed PR loses access", async () => {
  assert.equal(cell('=HYPERLINK("x")'), `"'=HYPERLINK(""x"")"`);
  assert.ok((await exportCsv(db, pr, at)).csv.startsWith('"Name","Instagram ID"'));
  const takenDown = (removedAt) => db.update(s.campaigns).set({ removedAt }).where(eq(s.campaigns.id, at));
  await takenDown(new Date());
  await assert.rejects(sheet(db, pr, at), code("NOT_FOUND"));
  await assert.rejects(exportCsv(db, pr, at), code("NOT_FOUND"));
  assert.ok((await sheet(db, owner, at)).rows.length);
  await takenDown(null);
  await removePr(db, owner, at);
  await assert.rejects(sheet(db, pr, at), code("NOT_FOUND"));
  await assert.rejects(exportCsv(db, pr, at), code("NOT_FOUND"));
});

test("confirm links a person who joined after being added", async () => {
  const late = "00000000-0000-4000-8000-000000000902";
  const c = await createCampaign(db, owner, agency, { ...base, title: "Late joiner", prOn: true });
  await publishCampaign(db, owner, c.id);
  await accept(db, pr, (await invite(db, owner, c.id, terms)).token);
  const row = await addRow(db, pr, c.id, { instagram: "late.joiner", name: "Late", quotePaise: 100000 });
  await send(db, pr, c.id);
  await review(db, owner, c.id, row.id, { decision: "approved", quotePaise: 100000 });
  assert.equal((await confirm(db, owner, c.id)).needsJoin, 1);
  await db.insert(s.users).values({ id: late, name: "Late Joiner" });
  await db.insert(s.creatorProfiles).values({ userId: late, area: "RS Puram", niche: "Food", followers: 9000, instagram: "late.joiner" });
  // An unchecked ID is only a claim, so it does not link.
  assert.equal((await confirm(db, owner, c.id)).needsJoin, 1);
  await db.update(s.creatorProfiles).set({ igVerified: "late.joiner", igCheckedAt: new Date() }).where(eq(s.creatorProfiles.userId, late));
  assert.deepEqual(await confirm(db, owner, c.id), { selected: 0, waiting: 1, needsJoin: 0, priceChanged: 0 });
  assert.equal((await sheet(db, owner, c.id)).rows[0].linked, true);
});
