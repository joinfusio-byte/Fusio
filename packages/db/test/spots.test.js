import assert from "node:assert/strict";
import test from "node:test";
import { changeStatus } from "../dist/applications.js";
import { markPaid, myWork, reviewContent, submitContent } from "../dist/deliverables.js";
import { apply, listApplicants, myNotifications } from "../dist/campaigns.js";
import { createLocalDb, localIds, localUsers } from "../dist/local.js";

test("the last spot closes waiting applications and notifies both sides", async () => {
  const { db, close } = await createLocalDb();
  const { owner, viewer, arun, meena } = localUsers;
  await apply(db, meena, localIds.campaign, 300000, undefined, { message: "Hello" });
  assert.equal((await myNotifications(db, owner)).items.length, 1);
  assert.equal((await myNotifications(db, viewer)).items.length, 0);
  const list = () => listApplicants(db, owner, localIds.agency, localIds.campaign, { limit: 50 });
  const arunRow = (await list()).items.find((a) => a.name.startsWith("Arun"));
  await changeStatus(db, owner, arunRow.id, "Shortlisted");
  await changeStatus(db, owner, arunRow.id, "Selected");
  const after = (await list()).items.find((a) => a.name.startsWith("Meena"));
  assert.equal(after.status, "Closed");
  assert.equal(after.message, "Hello");
  assert.ok((await myNotifications(db, meena)).items.some((n) => n.kind === "application.Closed"));
  assert.equal((await myNotifications(db, arun)).items.length, 2);
  await assert.rejects(apply(db, meena, localIds.campaign, 300000), { code: "NO_SPOTS" });
  await close();
});

test("a resubmitted link can be approved after changes are requested", async () => {
  const { db, close } = await createLocalDb();
  const { owner, viewer, priya } = localUsers;
  const [app] = (await myWork(db, priya)).items;
  const latest = async () => (await myWork(db, priya)).items[0].latest;
  await submitContent(db, priya, app.id, "https://example.com/a");
  const first = await latest();
  await assert.rejects(reviewContent(db, owner, first.id, "changes_requested"), { code: "REASON_REQUIRED" });
  await reviewContent(db, owner, first.id, "changes_requested", "Add the shop front");
  await submitContent(db, priya, app.id, "https://example.com/b");
  await assert.rejects(reviewContent(db, owner, first.id, "approved"), { code: "INVALID_TRANSITION" });
  await assert.rejects(reviewContent(db, viewer, (await latest()).id, "approved"), { code: "INVALID_TRANSITION" });
  await reviewContent(db, owner, (await latest()).id, "approved");
  await markPaid(db, owner, app.id);
  assert.equal((await myWork(db, priya)).items[0].status, "Paid");
  await close();
});
