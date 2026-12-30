import test from "node:test";
import assert from "node:assert";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { apply, createCampaign, listAgencyCampaigns, publishCampaign } from "../src/campaigns.ts";
import { markPaid, reviewContent, submitContent, agencyWork } from "../src/deliverables.ts";
import { changeStatus } from "../src/applications.ts";
import { addReview } from "../src/reviews.ts";
import { ids, seed } from "../src/seed.ts";

const db = drizzle(new PGlite());
await migrate(db, { migrationsFolder: fileURLToPath(new URL("../migrations", import.meta.url)) });
await seed(db);
const code = (c) => (e) => e.code === c;
const { owner, arun, agency } = ids;
const base = { description: "A complete test campaign description.", deliverables: "1 reel", title: "Dinner for a reel", area: "RS Puram", spots: 1, deadline: "2099-01-01", payType: "barter", minPaise: 0, maxPaise: 0 };

test("barter ends at approval, with reviews and nothing to pay", async () => {
  await assert.rejects(createCampaign(db, owner, agency, base), code("BARTER_DETAILS"));
  await assert.rejects(createCampaign(db, owner, agency, { ...base, barter: "Dinner", minPaise: 100, maxPaise: 100 }), code("INVALID_PAY_RANGE"));
  const campaign = await createCampaign(db, owner, agency, { ...base, barter: "Dinner for two" });
  await publishCampaign(db, owner, campaign.id);
  // A quote sent for barter work is ignored.
  const application = await apply(db, arun, campaign.id, 5000);
  assert.equal(application.quotePaise, 0);
  await changeStatus(db, owner, application.id, "Shortlisted");
  await changeStatus(db, owner, application.id, "Selected");
  await submitContent(db, arun, application.id, "https://example.com/reel");
  const item = (await agencyWork(db, owner, agency)).items.find((w) => w.id === application.id);
  await reviewContent(db, owner, item.latest.id, "approved");
  await assert.rejects(markPaid(db, owner, application.id), code("INVALID_TRANSITION"));
  assert.equal((await listAgencyCampaigns(db, owner, agency)).items.find((c) => c.id === campaign.id).toPay, 0);
  await addReview(db, arun, application.id, 5);
});
