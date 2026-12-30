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

test("a payment record shows only with enough results", async () => {
  const mine = async (id) => (await agencyWork(db, owner, agency)).items.find((w) => w.id === id);
  const done = [];
  let campaign;
  for (const title of ["One", "Two", "Three"]) {
    campaign = await createCampaign(db, owner, agency, { description: "A complete test campaign description.", deliverables: "1 reel", title, area: "RS Puram", spots: 1, deadline: "2099-01-01", minPaise: 100000, maxPaise: 100000, payWithinDays: 3 });
    await publishCampaign(db, owner, campaign.id);
    const application = await apply(db, arun, campaign.id, 100000, undefined, { acceptedTerms: true });
    await changeStatus(db, owner, application.id, "Shortlisted");
    await changeStatus(db, owner, application.id, "Selected");
    await submitContent(db, arun, application.id, "https://example.com/reel");
    await reviewContent(db, owner, (await mine(application.id)).latest.id, "approved");
    done.push(application.id);
  }
  const record = async (today) => (await getCampaign(db, null, campaign.id, today)).payments;
  assert.match((await mine(done[0])).payBy, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(await record(), null);
  assert.deepEqual(await record("2099-01-01"), { onTime: 0, late: 0, overdue: 3 });
  for (const id of done) await markPaid(db, owner, id);
  assert.deepEqual(await record(), { onTime: 3, late: 0, overdue: 0 });
  assert.equal((await mine(done[0])).payBy, null);
});
