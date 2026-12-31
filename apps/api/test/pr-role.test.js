const test = require("node:test");
const assert = require("node:assert");
const { createApp } = require("../dist/create-app.js");
const { devContext } = require("../dist/context.js");

const priya = "00000000-0000-4000-8000-000000000004";
const arun = "00000000-0000-4000-8000-000000000005";
const agency = "00000000-0000-4000-8000-000000000006";
const request = { justification: "I run creator shortlists.", agenciesWorked: "ABC Influencer Agency", whatsapp: "9000000001" };

async function withApi(run) {
  const context = await devContext({ NODE_ENV: "test", DEV_LOGIN: "1" });
  const app = await createApp(false, context);
  await app.listen(0, "127.0.0.1");
  const url = await app.getUrl();
  const call = async (who, method, path, body) => {
    const res = await fetch(url + path, {
      method,
      headers: { ...(who && { "x-dev-user": who }), ...(body && { "content-type": "application/json" }) },
      body: body && JSON.stringify(body),
    });
    return { status: res.status, body: await res.json() };
  };
  const ok = async (...requestArgs) => {
    const res = await call(...requestArgs);
    assert.ok(res.status < 300, `${requestArgs[0]} ${requestArgs[1]} ${requestArgs[2]}: ${JSON.stringify(res.body)}`);
    return res.body;
  };
  const fails = async (status, code, ...requestArgs) => {
    const res = await call(...requestArgs);
    assert.deepEqual([res.status, res.body.error?.code], [status, code], `${requestArgs[0]} ${requestArgs[1]} ${requestArgs[2]}`);
  };
  try {
    await run({ ok, fails });
  } finally {
    await app.close();
    await context.close();
  }
}

test("PR role: request, admin approval, circle-only campaign, consent-gated shortlist", () => withApi(async ({ ok, fails }) => {
  await fails(401, "UNAUTHENTICATED", null, "GET", "/pr-role/status");
  assert.equal((await ok("priya", "GET", "/pr-role/status")).status, "none");
  await fails(403, "PROFILE_REQUIRED", "owner", "POST", "/pr-role/request", request);
  await fails(400, "VALIDATION_FAILED", "priya", "POST", "/pr-role/request", { ...request, whatsapp: "123" });
  await ok("priya", "POST", "/pr-role/request", request);
  await fails(403, "PR_NOT_APPROVED", "priya", "GET", "/pr-role/campaigns");
  await fails(403, "FORBIDDEN", "priya", "GET", "/pr-role/admin/requests");
  assert.equal((await ok("admin", "GET", "/pr-role/admin/requests")).items[0].userId, priya);
  await fails(400, "VALIDATION_FAILED", "admin", "POST", `/pr-role/admin/requests/${priya}/review`, { decision: "rejected" });
  await ok("admin", "POST", `/pr-role/admin/requests/${priya}/review`, { decision: "approved" });
  assert.equal((await ok("priya", "GET", "/pr-role/status")).isApprovedPr, true);
  assert.equal((await ok("priya", "GET", "/me")).prRole, "approved");

  // Circle-only: no circleId is a validation error, and Discover never lists it.
  const circle = await ok("admin", "POST", "/admin/circles", { name: "foodies", description: "Food creators" });
  await ok("priya", "POST", `/circles/${circle.id}/join`);
  await ok("arun", "POST", `/circles/${circle.id}/join`);
  const fields = {
    title: "Circle cafe launch", area: "RS Puram", minPaise: 100000, maxPaise: 500000, spots: 2,
    deadline: "2099-01-01", description: "A complete test campaign description.", deliverables: "1 reel",
  };
  await fails(400, "VALIDATION_FAILED", "priya", "POST", "/pr-role/campaigns", fields);
  await fails(403, "PR_NOT_APPROVED", "arun", "POST", "/pr-role/campaigns", { ...fields, circleId: circle.id });
  const campaign = await ok("priya", "POST", "/pr-role/campaigns", { ...fields, circleId: circle.id });
  assert.equal(campaign.visibility, "circle");
  assert.equal(campaign.agencyId, null);
  await ok("priya", "POST", `/pr-role/campaigns/${campaign.id}/publish`);
  assert.ok(!(await ok(null, "GET", "/campaigns?limit=50")).items.some((c) => c.id === campaign.id));
  await fails(404, "NOT_FOUND", "meena", "GET", `/campaigns/${campaign.id}`);
  await fails(404, "NOT_FOUND", null, "GET", `/campaigns/${campaign.id}`);
  assert.equal((await ok("arun", "GET", `/campaigns/${campaign.id}`)).visibility, "circle");
  await fails(404, "NOT_FOUND", "meena", "POST", `/campaigns/${campaign.id}/applications`, { quotePaise: 200000 });
  await ok("arun", "POST", `/campaigns/${campaign.id}/applications`, { quotePaise: 200000 });
  await ok("priya", "POST", `/campaigns/${campaign.id}/applications`, { quotePaise: 150000 });

  const list = await ok("priya", "POST", "/pr-role/shortlists", {
    title: "Cafe list", campaignId: campaign.id, agencyId: agency, commissionPayer: "creator", commissionBps: 1000,
  });
  const row = await ok("priya", "POST", `/pr-role/shortlists/${list.id}/rows`, { creatorId: arun, quotePaise: 200000 });
  await fails(400, "VALIDATION_FAILED", "priya", "POST", `/pr-role/shortlists/${list.id}/rows`, { creatorId: arun, paymentDetails: "x@upi" });
  await ok("priya", "POST", `/pr-role/shortlists/${list.id}/rows/${row.id}/consent-request`);
  await fails(404, "NOT_FOUND", "priya", "POST", `/pr-role/consents/${row.id}/decide`, { decision: "approved", paymentDetails: "priya@upi" });
  await ok("arun", "POST", `/pr-role/consents/${row.id}/decide`, { decision: "approved", paymentDetails: "arun@okbank" });
  assert.deepEqual((await ok("owner", "GET", "/pr-role/agency/shortlists")).items, []);
  await ok("priya", "POST", `/pr-role/shortlists/${list.id}/send`);
  const seen = await ok("owner", "GET", `/pr-role/agency/shortlists/${list.id}`);
  assert.equal(seen.rows[0].paymentDetails, "arun@okbank");
  assert.equal(seen.summary.commissionPaise, 20000);
  await fails(404, "NOT_FOUND", "outsider", "GET", `/pr-role/agency/shortlists/${list.id}`);
  assert.ok((await ok("priya", "GET", `/pr-role/shortlists/${list.id}/export`)).csv.includes("arun@okbank"));
  assert.equal((await ok("priya", "GET", "/pr-role/commission")).totals.commissionPaise, 20000);
}));
