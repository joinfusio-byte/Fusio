const test = require("node:test");
const assert = require("node:assert");
const { createApp } = require("../dist/create-app.js");
const { devContext } = require("../dist/context.js");
const { readEnv } = require("../dist/env.js");

const agency = "00000000-0000-4000-8000-000000000006";
const seeded = "00000000-0000-4000-8000-000000000008";
const draft = "00000000-0000-4000-8000-000000000009";
const priyaApplication = "00000000-0000-4000-8000-000000000010";
const arunApplication = "00000000-0000-4000-8000-000000000011";
const deadline = new Date(Date.now() + 10 * 86_400_000).toISOString().slice(0, 10);
const newCampaign = { description: "A complete test campaign description.", deliverables: "1 reel", title: "Cafe week", area: "Peelamedu", minPaise: 100000, maxPaise: 200000, spots: 1, deadline };

/** Each test gets its own server and sample data. */
async function withApi(run) {
  const context = await devContext({ NODE_ENV: "test", DEV_LOGIN: "1" });
  const app = await createApp(false, context);
  await app.listen(0, "127.0.0.1");
  const url = await app.getUrl();
  const call = async (who, method, path, body) => {
    const res = await fetch(url + path, {
      method,
      headers: { ...(who && { "x-dev-user": who }), ...(body && { "content-type": "application/json" }) },
      body: typeof body === "string" ? body : body && JSON.stringify(body),
    });
    return { status: res.status, body: await res.json() };
  };
  const fails = async (status, code, ...request) => {
    const res = await call(...request);
    assert.deepEqual([res.status, res.body.error?.code], [status, code], `${request[0]} ${request[1]} ${request[2]}`);
    return res.body.error;
  };
  try {
    await run(call, fails);
  } finally {
    await app.close();
    await context.close();
  }
}

test("the stand-in login cannot start in production or by accident", async () => {
  for (const NODE_ENV of ["production", undefined, "staging"]) {
    assert.throws(() => readEnv({ NODE_ENV, DEV_LOGIN: "1" }), /NODE_ENV/);
    await assert.rejects(devContext({ NODE_ENV, DEV_LOGIN: "1" }), /NODE_ENV/);
  }
  await assert.rejects(devContext({ NODE_ENV: "development" }), /DEV_LOGIN/);
  assert.equal(readEnv({ NODE_ENV: "production" }).DEV_LOGIN, false);
});

test("without it the API ignores the login header and serves no data", async () => {
  const app = await createApp(false);
  await app.listen(0, "127.0.0.1");
  try {
    const url = await app.getUrl();
    for (const path of ["/me", "/campaigns"]) {
      const res = await fetch(url + path, { headers: { "x-dev-user": "owner" } });
      assert.equal(res.status, 503);
      assert.equal((await res.json()).error.code, "NOT_CONFIGURED");
    }
  } finally {
    await app.close();
  }
});

test("public reads, sign-in and input checks", () => withApi(async (call, fails) => {
  const list = await call(null, "GET", "/campaigns");
  assert.deepEqual(list.body.items.map((c) => c.id), [seeded]);
  assert.doesNotMatch(JSON.stringify(list.body), /phone|"000000000\d"/);
  assert.equal((await call(null, "GET", "/campaigns?area=Gandhipuram")).body.items.length, 0);
  assert.equal((await call(null, "GET", `/campaigns/${seeded}`)).body.agencyName, "ABC Influencer Agency");
  await fails(404, "NOT_FOUND", null, "GET", `/campaigns/${draft}`);
  await fails(404, "NOT_FOUND", "priya", "GET", `/campaigns/${draft}`);
  assert.equal((await call("viewer", "GET", `/campaigns/${draft}`)).body.status, "draft");
  await fails(404, "NOT_FOUND", null, "GET", "/campaigns/not-an-id");
  await fails(401, "UNAUTHENTICATED", null, "GET", "/me");
  await fails(401, "UNAUTHENTICATED", "constructor", "GET", "/me");
  assert.equal((await call("owner", "GET", "/me")).body.agencies[0].role, "owner");
  await fails(400, "VALIDATION_FAILED", null, "GET", "/campaigns?limit=500");
  const extra = await fails(400, "VALIDATION_FAILED", "meena", "POST", `/campaigns/${seeded}/applications`, { quotePaise: 1000, creatorId: "x" });
  assert.ok(extra.details.fields);
  await fails(400, "BAD_REQUEST", "meena", "POST", `/campaigns/${seeded}/applications`, "{not json");
}));

test("apply, withdraw and apply again", () => withApi(async (call, fails) => {
  const apply = `/campaigns/${seeded}/applications`;
  const first = await call("meena", "POST", apply, { quotePaise: 350000 });
  assert.equal(first.status, 201);
  assert.equal(first.body.status, "Applied");
  await fails(409, "APPLICATION_ALREADY_EXISTS", "meena", "POST", apply, { quotePaise: 350000 });
  await fails(403, "PROFILE_REQUIRED", "owner", "POST", apply, { quotePaise: 350000 });
  await fails(404, "NOT_FOUND", "meena", "POST", `/campaigns/${draft}/applications`, { quotePaise: 350000 });
  await fails(404, "NOT_FOUND", "arun", "POST", `/applications/${first.body.id}/withdraw`);
  assert.equal((await call("meena", "POST", `/applications/${first.body.id}/withdraw`)).status, 200);
  assert.equal((await call("meena", "POST", apply, { quotePaise: 360000 })).status, 201);
  const mine = await call("meena", "GET", "/me/applications?limit=1");
  assert.equal(mine.body.items[0].status, "Applied");
  const rest = await call("meena", "GET", `/me/applications?limit=1&cursor=${mine.body.nextCursor}`);
  assert.deepEqual([rest.body.items[0].status, rest.body.nextCursor], ["Withdrawn", null]);
}));

test("applicants, roles, contact reveal and spot limit", () => withApi(async (call, fails) => {
  const applicants = `/agencies/${agency}/campaigns/${seeded}/applications`;
  const phones = async (who) => (await call(who, "GET", applicants)).body.items.map((a) => a.phone ?? null);
  assert.deepEqual(await phones("owner"), ["0000000001", null]);
  assert.deepEqual(await phones("viewer"), [null, null]);
  const page = (await call("owner", "GET", `${applicants}?limit=1`)).body;
  const next = (await call("owner", "GET", `${applicants}?limit=1&cursor=${page.nextCursor}`)).body;
  assert.deepEqual([page.items[0].id, next.items[0].id, next.nextCursor], [priyaApplication, arunApplication, null]);
  await fails(404, "NOT_FOUND", "outsider", "GET", applicants);
  await fails(404, "NOT_FOUND", "priya", "GET", applicants);

  const status = `/applications/${arunApplication}/status`;
  await fails(409, "INVALID_TRANSITION", "owner", "PATCH", status, { status: "Selected" });
  await fails(409, "INVALID_TRANSITION", "viewer", "PATCH", status, { status: "Shortlisted" });
  await fails(404, "NOT_FOUND", "outsider", "PATCH", status, { status: "Shortlisted" });
  await fails(400, "VALIDATION_FAILED", "owner", "PATCH", status, { status: "Paid" });
  assert.equal((await call("owner", "PATCH", status, { status: "Shortlisted" })).status, 200);
  assert.equal((await call("owner", "PATCH", status, { status: "Selected" })).status, 200);
  assert.deepEqual(await phones("owner"), ["0000000001", "0000000002"]);
  await fails(409, "NO_SPOTS", "meena", "POST", `/campaigns/${seeded}/applications`, { quotePaise: 1000 });
  await fails(422, "REASON_REQUIRED", "owner", "PATCH", `/applications/${priyaApplication}/status`, { status: "Cancelled" });
}));

test("create, edit, publish and close a campaign", () => withApi(async (call, fails) => {
  const create = `/agencies/${agency}/campaigns`;
  await fails(403, "FORBIDDEN", "viewer", "POST", create, newCampaign);
  await fails(404, "NOT_FOUND", "outsider", "POST", create, newCampaign);
  await fails(400, "VALIDATION_FAILED", "owner", "POST", create, { ...newCampaign, maxPaise: 1 });
  await fails(422, "DEADLINE_PASSED", "owner", "POST", create, { ...newCampaign, deadline: "2020-01-01" });
  const made = await call("owner", "POST", create, newCampaign);
  assert.deepEqual([made.status, made.body.status], [201, "draft"]);
  const campaign = `/campaigns/${made.body.id}`;
  await fails(422, "INVALID_PAY_RANGE", "owner", "PATCH", campaign, { minPaise: 900000 });
  assert.equal((await call("owner", "PATCH", campaign, { title: "Cafe fortnight" })).body.title, "Cafe fortnight");
  await fails(403, "FORBIDDEN", "viewer", "POST", `${campaign}/publish`);
  assert.equal((await call("owner", "POST", `${campaign}/publish`)).body.status, "published");
  await fails(409, "INVALID_TRANSITION", "owner", "PATCH", campaign, { title: "Too late" });
  const page = await call(null, "GET", "/campaigns?limit=1");
  const next = await call(null, "GET", `/campaigns?limit=1&cursor=${page.body.nextCursor}`);
  assert.deepEqual([page.body.items[0].id, next.body.items[0].id, next.body.nextCursor], [made.body.id, seeded, null]);

  await call("meena", "POST", `${campaign}/applications`, { quotePaise: 150000 });
  assert.equal((await call("owner", "POST", `${campaign}/close`)).body.status, "closed");
  const mine = await call("meena", "GET", "/me/applications");
  assert.deepEqual([mine.body.items[0].status, mine.body.items[0].campaignTitle], ["Closed", "Cafe fortnight"]);
  assert.equal((await call("meena", "GET", campaign)).status, 200);
  await fails(404, "NOT_FOUND", "arun", "GET", campaign);
  await fails(409, "CAMPAIGN_CLOSED", "arun", "POST", `${campaign}/applications`, { quotePaise: 150000 });
}));

test("a user saves their own creator profile and can then apply", () => withApi(async (call, fails) => {
  const profile = { name: "Outsider Creator", area: "RS Puram", niche: "Food", followers: 900, phone: "98765 43210" };
  await fails(401, "UNAUTHENTICATED", null, "PUT", "/me/creator-profile", profile);
  await fails(403, "PROFILE_REQUIRED", "newcomer", "POST", `/campaigns/${seeded}/applications`, { quotePaise: 1000 });
  await fails(400, "VALIDATION_FAILED", "newcomer", "PUT", "/me/creator-profile", { ...profile, phone: "abc" });
  await fails(400, "VALIDATION_FAILED", "newcomer", "PUT", "/me/creator-profile", { ...profile, userId: agency });
  assert.equal((await call("newcomer", "PUT", "/me/creator-profile", profile)).status, 200);
  await call("newcomer", "PUT", "/me/creator-profile", { ...profile, followers: 950 });
  const me = (await call("newcomer", "GET", "/me")).body;
  assert.deepEqual([me.name, me.phone, me.creatorProfile.followers], ["Outsider Creator", "9876543210", 950]);
  // The sample campaign asks for 5,000 to 30,000 followers.
  await fails(403, "NOT_ELIGIBLE", "newcomer", "POST", `/campaigns/${seeded}/applications`, { quotePaise: 1000 });
  await call("newcomer", "PUT", "/me/creator-profile", { ...profile, followers: 6000 });
  assert.equal((await call("newcomer", "POST", `/campaigns/${seeded}/applications`, { quotePaise: 1000 })).status, 201);
}));

test("saved campaigns belong to the person who saved them", () => withApi(async (call, fails) => {
  await fails(404, "NOT_FOUND", "meena", "PUT", `/me/saved/${draft}`);
  await call("meena", "PUT", `/me/saved/${seeded}`);
  await call("meena", "PUT", `/me/saved/${seeded}`);
  assert.deepEqual((await call("meena", "GET", "/me/saved")).body.items.map((c) => c.category), ["Food"]);
  assert.equal((await call("arun", "GET", "/me/saved")).body.items.length, 0);
  await call("meena", "DELETE", `/me/saved/${seeded}`);
  assert.equal((await call("meena", "GET", "/me/saved")).body.items.length, 0);
}));

test("community: visitors see nothing, only the agency announces and removes", () => withApi(async (call, fails) => {
  const room = async (who) => (await call(who, "GET", `/campaigns/${seeded}/community`)).body;
  assert.deepEqual((await room("meena")).posts, []);
  await call("meena", "POST", `/campaigns/${seeded}/join`);
  await fails(409, "INVALID_TRANSITION", "meena", "POST", `/campaigns/${seeded}/posts`, { type: "announcement", body: "x" });
  await call("owner", "POST", `/campaigns/${seeded}/posts`, { type: "announcement", body: "Shoot on Saturday" });
  const [post] = (await room("meena")).posts;
  await fails(403, "FORBIDDEN", "meena", "PATCH", `/posts/${post.id}`, { removed: true });
  await call("owner", "PATCH", `/posts/${post.id}`, { removed: true });
  assert.deepEqual((await room("meena")).posts, []);
}));

test("a new agency cannot publish until an admin verifies it", () => withApi(async (call, fails) => {
  await fails(403, "FORBIDDEN", "owner", "POST", "/agencies", { name: "Second" });
  await fails(403, "FORBIDDEN", "owner", "GET", "/admin/queue");
  const { id } = (await call("newcomer", "POST", "/agencies", { name: "Meena Media" })).body;
  const draftId = (await call("newcomer", "POST", `/agencies/${id}/campaigns`, newCampaign)).body.id;
  await fails(403, "AGENCY_NOT_VERIFIED", "newcomer", "POST", `/campaigns/${draftId}/publish`);
  await fails(403, "FORBIDDEN", "newcomer", "POST", `/admin/agencies/${id}/verify`);
  const before = (await call("admin", "GET", "/admin/queue")).body;
  assert.equal(before.agencies[0].name, "Meena Media");
  await call("admin", "POST", `/admin/agencies/${id}/verify`);
  const after = (await call("admin", "GET", "/admin/queue")).body.counts;
  assert.equal(after.verifiedAgencies, before.counts.verifiedAgencies + 1);
  assert.ok(after.people > 0 && after.agencies >= after.verifiedAgencies);
  assert.equal((await call("newcomer", "POST", `/campaigns/${draftId}/publish`)).status, 200);
}));

test("pause hides a campaign and stops applications until it is resumed", () => withApi(async (call, fails) => {
  const listed = async () => (await call(null, "GET", "/campaigns")).body.items.some((c) => c.id === seeded);
  await fails(403, "FORBIDDEN", "viewer", "POST", `/campaigns/${seeded}/pause`);
  await fails(404, "NOT_FOUND", "outsider", "POST", `/campaigns/${seeded}/pause`);
  await fails(409, "INVALID_TRANSITION", "owner", "POST", `/campaigns/${draft}/pause`);
  assert.equal((await call("owner", "POST", `/campaigns/${seeded}/pause`)).body.status, "paused");
  assert.equal(await listed(), false);
  await fails(409, "CAMPAIGN_CLOSED", "meena", "POST", `/campaigns/${seeded}/applications`, { quotePaise: 100000 });
  await fails(404, "NOT_FOUND", "meena", "POST", `/campaigns/${seeded}/join`);
  assert.equal((await call("owner", "POST", `/campaigns/${seeded}/resume`)).body.status, "published");
  assert.equal(await listed(), true);
  await call("owner", "POST", `/campaigns/${seeded}/pause`);
  assert.equal((await call("owner", "POST", `/campaigns/${seeded}/close`)).body.status, "closed");
  await fails(409, "INVALID_TRANSITION", "owner", "POST", `/campaigns/${seeded}/resume`);
}));

test("community: votes, one accepted answer and blocking", () => withApi(async (call, fails) => {
  const room = async (who) => (await call(who, "GET", `/campaigns/${seeded}/community`)).body;
  await call("meena", "POST", `/campaigns/${seeded}/join`);
  await call("meena", "POST", `/campaigns/${seeded}/posts`, { type: "question", body: "Which day?" });
  const [{ id }] = (await room("meena")).posts;

  await call("meena", "PUT", `/posts/${id}/vote`, { value: 1 });
  await call("meena", "PUT", `/posts/${id}/vote`, { value: 1 });
  await call("owner", "PUT", `/posts/${id}/vote`, { value: 1 });
  assert.deepEqual([(await room("meena")).posts[0].score, (await room("meena")).posts[0].myVote], [2, 1]);
  await call("meena", "PUT", `/posts/${id}/vote`, { value: 0 });
  assert.equal((await room("meena")).posts[0].score, 1);
  await fails(400, "VALIDATION_FAILED", "meena", "PUT", `/posts/${id}/vote`, { value: 5 });

  await call("owner", "POST", `/posts/${id}/comments`, { body: "Saturday" });
  await call("owner", "POST", `/posts/${id}/comments`, { body: "Sunday, sorry" });
  const [first, second] = (await room("meena")).posts[0].replies;
  await fails(403, "FORBIDDEN", "meena", "PATCH", `/comments/${first.id}`, { accepted: true });
  await call("owner", "PATCH", `/comments/${first.id}`, { accepted: true });
  await call("owner", "PATCH", `/comments/${second.id}`, { accepted: true });
  assert.deepEqual((await room("meena")).posts[0].replies.map((r) => [r.body, r.accepted]), [["Sunday, sorry", true], ["Saturday", false]]);

  // Agency staff cannot be blocked, and nobody can block themselves.
  await fails(403, "FORBIDDEN", "meena", "POST", `/comments/${first.id}/block`);
  await fails(403, "FORBIDDEN", "meena", "POST", `/posts/${id}/block`);

  await call("arun", "POST", `/campaigns/${seeded}/join`);
  await call("arun", "POST", `/posts/${id}/block`);
  assert.deepEqual((await room("arun")).posts, []);
  await fails(404, "NOT_FOUND", "arun", "POST", `/posts/${id}/comments`, { body: "x" });
  await fails(403, "FORBIDDEN", "owner", "POST", `/posts/${id}/block`);
  // It works both ways, and the other person is not told.
  await call("arun", "POST", `/campaigns/${seeded}/posts`, { type: "discussion", body: "From Arun" });
  assert.deepEqual((await room("meena")).posts.map((p) => p.body), ["Which day?"]);
  const [blocked] = (await call("arun", "GET", "/me/blocks")).body.items;
  await call("arun", "DELETE", `/me/blocks/${blocked.id}`);
  assert.equal((await room("meena")).posts.length, 2);
}));
