import test from "node:test";
import assert from "node:assert";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { apply, createCampaign, getCampaign, publishCampaign } from "../src/campaigns.ts";
import { agencyWork, markPaid, reviewContent, submitContent } from "../src/deliverables.ts";
import { changeStatus } from "../src/applications.ts";
import { ids, seed } from "../src/seed.ts";

const db = drizzle(new PGlite());
await migrate(db, { migrationsFolder: fileURLToPath(new URL("../migrations", import.meta.url)) });
await seed(db);
const { owner, arun, agency } = ids;

test("a promised payment is due, then overdue, then recorded", async () => {
  const campaign = await createCampaign(db, owner, agency, { title: "Cafe reel", area: "RS Puram", spots: 1, deadline: "2099-01-01", minPaise: 100000, maxPaise: 100000, payWithinDays: 3 });
  await publishCampaign(db, owner, campaign.id);
  const application = await apply(db, arun, campaign.id, 100000, undefined, { acceptedTerms: true });
  await changeStatus(db, owner, application.id, "Shortlisted");
  await changeStatus(db, owner, application.id, "Selected");
  await submitContent(db, arun, application.id, "https://example.com/reel");
  const mine = async () => (await agencyWork(db, owner, agency)).items.find((w) => w.id === application.id);
  await reviewContent(db, owner, (await mine()).latest.id, "approved");
  assert.match((await mine()).payBy, /^\d{4}-\d{2}-\d{2}$/);
  assert.deepEqual((await getCampaign(db, null, campaign.id)).payments, { onTime: 0, late: 0, overdue: 0 });
  assert.deepEqual((await getCampaign(db, null, campaign.id, "2099-01-01")).payments, { onTime: 0, late: 0, overdue: 1 });
  await markPaid(db, owner, application.id);
  assert.deepEqual((await getCampaign(db, null, campaign.id)).payments, { onTime: 1, late: 0, overdue: 0 });
  assert.equal((await mine()).payBy, null);
});
