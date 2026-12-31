const test = require("node:test");
const assert = require("node:assert");
const { createApp } = require("../dist/create-app.js");
const { devContext } = require("../dist/context.js");

const agency = "00000000-0000-4000-8000-000000000006";
const seeded = "00000000-0000-4000-8000-000000000008";
const priyaApplication = "00000000-0000-4000-8000-000000000010";

/** Each test gets its own server and sample data. */
async function withApi(run) {
  const context = await devContext({ NODE_ENV: "test", DEV_LOGIN: "1" });
  const app = await createApp(false, context);
  await app.listen(0, "127.0.0.1");
  const url = await app.getUrl();
  const call = async (who, method, path, body) => {
    const res = await fetch(url + path, { method, headers: { "x-dev-user": who, ...(body && { "content-type": "application/json" }) }, body: body && JSON.stringify(body) });
    return { status: res.status, body: await res.json() };
  };
  const ok = async (...request) => {
    const res = await call(...request);
    assert.ok(res.status < 300, `${request[0]} ${request[1]} ${request[2]} gave ${res.status} ${res.body.error?.code}`);
    return res.body;
  };
  const fails = async (status, code, ...request) => {
    const res = await call(...request);
    assert.deepEqual([res.status, res.body.error?.code], [status, code], `${request[0]} ${request[1]} ${request[2]}`);
  };
  try {
    await run(ok, fails);
  } finally {
    await app.close();
    await context.close();
  }
}
const applicants = `/agencies/${agency}/campaigns/${seeded}/applications`;
const priyas = async (ok) => (await ok("owner", "GET", applicants)).items.find((a) => a.id === priyaApplication);

test("deleting an account removes personal details and ends open work", () => withApi(async (ok, fails) => {
  await fails(409, "AGENCY_OWNER", "owner", "DELETE", "/me");
  await ok("priya", "DELETE", "/me");
  const row = await priyas(ok);
  assert.deepEqual([row.name, row.status], ["Deleted user", "Cancelled"]);
  assert.deepEqual([row.phone, row.instagram], [undefined, ""]); assert.doesNotMatch(JSON.stringify(row), /priya/i);
}));

test("portfolio is saved and the full rate card waits for shortlisting", () => withApi(async (ok, fails) => {
  const profile = { name: "Arun", area: "Peelamedu", niche: "Lifestyle", followers: 22100, phone: "0000000002", bio: "Food and city", portfolio: ["https://example.com/one"], reelPaise: 500000, storyPaise: 100000, postPaise: null };
  await fails(400, "VALIDATION_FAILED", "arun", "PUT", "/me/creator-profile", { ...profile, portfolio: ["http://example.com/one"] });
  await ok("arun", "PUT", "/me/creator-profile", profile);
  const arun = async () => (await ok("owner", "GET", applicants)).items.find((a) => a.id !== priyaApplication);
  const before = await arun();
  assert.deepEqual([before.bio, before.portfolio, before.fromPaise, before.reelPaise], ["Food and city", "https://example.com/one", 100000, undefined]);
  await ok("owner", "PATCH", `/applications/${before.id}/status`, { status: "Shortlisted" });
  assert.equal((await arun()).reelPaise, 500000);
}));

test("both sides review once, after payment", () => withApi(async (ok, fails) => {
  const review = `/applications/${priyaApplication}/review`;
  await ok("priya", "POST", `/applications/${priyaApplication}/deliverables`, { url: "https://example.com/reel" });
  const work = (await ok("owner", "GET", `/agencies/${agency}/deliverables`)).items.find((w) => w.id === priyaApplication);
  await ok("owner", "PATCH", `/deliverables/${work.latest.id}/review`, { verdict: "approved" });
  await fails(409, "INVALID_TRANSITION", "priya", "POST", review, { rating: 5 });
  await ok("owner", "POST", `/applications/${priyaApplication}/paid`);
  await fails(403, "FORBIDDEN", "viewer", "POST", review, { rating: 1 });
  await fails(404, "NOT_FOUND", "outsider", "POST", review, { rating: 1 });
  await ok("owner", "POST", review, { rating: 4, comment: "On time" });
  await fails(409, "ALREADY_REVIEWED", "owner", "POST", review, { rating: 2 });
  const mine = async () => (await ok("priya", "GET", "/me/applications")).items.find((a) => a.id === priyaApplication);
  // The other side's words show only after your own review.
  assert.equal((await mine()).receivedComment, null);
  await ok("priya", "POST", review, { rating: 5 });
  assert.deepEqual([(await mine()).receivedRating, (await mine()).receivedComment], [4, "On time"]);
}));

/** Takes Priya's seeded application through to paid, so both sides may review. */
async function payPriya(ok) {
  await ok("priya", "POST", `/applications/${priyaApplication}/deliverables`, { url: "https://example.com/reel" });
  const work = (await ok("owner", "GET", `/agencies/${agency}/deliverables`)).items.find((w) => w.id === priyaApplication);
  await ok("owner", "PATCH", `/deliverables/${work.latest.id}/review`, { verdict: "approved" });
  await ok("owner", "POST", `/applications/${priyaApplication}/paid`);
}

test("an admin removes or keeps a reported review", () => withApi(async (ok, fails) => {
  const review = `/applications/${priyaApplication}/review`;
  await payPriya(ok);
  await ok("owner", "POST", review, { rating: 4, comment: "On time" });
  await ok("priya", "POST", review, { rating: 5, comment: "Paid quickly" });
  const rating = async () => { const c = await ok("priya", "GET", `/campaigns/${seeded}`); return [c.agencyRating, c.agencyReviews]; };
  const mine = async () => (await ok("priya", "GET", "/me/applications")).items.find((a) => a.id === priyaApplication);
  const queued = async () => (await ok("admin", "GET", "/admin/queue")).reports.filter((r) => r.kind === "review");
  assert.deepEqual(await rating(), [5, 1]);

  await fails(403, "FORBIDDEN", "viewer", "POST", `${review}/report`, { reason: "Not true" });
  await fails(404, "NOT_FOUND", "outsider", "POST", `${review}/report`, { reason: "Not true" });

  // The agency reports what the creator wrote, and the admin removes it.
  await ok("owner", "POST", `${review}/report`, { reason: "Not true" });
  const [first] = await queued();
  await fails(403, "FORBIDDEN", "owner", "POST", `/admin/reports/${first.id}`, { remove: true });
  await ok("admin", "POST", `/admin/reports/${first.id}`, { remove: true });
  assert.deepEqual(await rating(), [null, 0]);
  assert.equal((await priyas(ok)).receivedRating, null);
  assert.deepEqual(await queued(), []);
  // The writer still counts as having reviewed, and still sees what the agency wrote.
  assert.deepEqual([(await mine()).reviewed, (await mine()).receivedRating], [true, 4]);
  await fails(404, "NOT_FOUND", "owner", "POST", `${review}/report`, { reason: "Again" });
  // A removed review cannot be replaced with a new one.
  await fails(409, "ALREADY_REVIEWED", "priya", "POST", review, { rating: 1 });

  // The creator reports what the agency wrote, and the admin dismisses it.
  await ok("priya", "POST", `${review}/report`, { reason: "Unfair" });
  const [second] = await queued();
  await ok("admin", "POST", `/admin/reports/${second.id}`, { remove: false });
  assert.deepEqual([(await mine()).receivedRating, (await mine()).receivedComment], [4, "On time"]);
  assert.deepEqual(await queued(), []);
}));

test("an Instagram link is saved as the username, and other text is refused", () => withApi(async (ok, fails) => {
  const save = { name: "Arun", area: "Peelamedu", niche: "Lifestyle", followers: 22100, phone: "0000000002" };
  const seen = async () => (await ok("owner", "GET", applicants)).items.find((a) => a.id !== priyaApplication).instagram;
  for (const [typed, saved] of [["https://www.instagram.com/arun.new/?hl=en", "arun.new"], ["instagram.com/arun_two", "arun_two"], [" @Arun3 ", "Arun3"]]) {
    await ok("arun", "PUT", "/me/creator-profile", { ...save, instagram: typed });
    assert.equal(await seen(), saved);
  }
  for (const instagram of ["two words", "https://example.com/arun", "a".repeat(31)]) await fails(400, "VALIDATION_FAILED", "arun", "PUT", "/me/creator-profile", { ...save, instagram });
  assert.equal(await seen(), "Arun3");
}));

test("a campaign description is saved, edited and shown, up to 2000 characters", () => withApi(async (ok, fails) => {
  const create = `/agencies/${agency}/campaigns`;
  const campaign = { description: "A complete test campaign description.", deliverables: "1 reel", title: "Described", area: "Peelamedu", minPaise: 100000, maxPaise: 200000, spots: 1, deadline: new Date(Date.now() + 10 * 86_400_000).toISOString().slice(0, 10) };
  await fails(400, "VALIDATION_FAILED", "owner", "POST", create, { ...campaign, description: "a".repeat(2001) });
  const { id } = await ok("owner", "POST", create, { ...campaign, description: "  Visit on Saturday.  " });
  const description = async (who) => (await ok(who, "GET", `/campaigns/${id}`)).description;
  assert.equal(await description("owner"), "Visit on Saturday.");
  await fails(400, "VALIDATION_FAILED", "owner", "PATCH", `/campaigns/${id}`, { description: "a".repeat(2001) });
  await ok("owner", "PATCH", `/campaigns/${id}`, { description: "a".repeat(2000) });
  await ok("owner", "POST", `/campaigns/${id}/publish`);
  assert.equal(await description("priya"), "a".repeat(2000));
}));

test("the creator adds the live post link after approval", () => withApi(async (ok, fails) => {
  const live = `/applications/${priyaApplication}/live`;
  const url = "https://example.com/live";
  const seen = async () => (await ok("owner", "GET", `/agencies/${agency}/deliverables`)).items.find((w) => w.id === priyaApplication).latest.liveUrl;
  const told = async () => (await ok("owner", "GET", "/me/notifications")).items.filter((n) => n.kind === "deliverable.live").length;

  await fails(409, "INVALID_TRANSITION", "priya", "POST", live, { url });
  await payPriya(ok);
  await fails(404, "NOT_FOUND", "arun", "POST", live, { url });
  await fails(404, "NOT_FOUND", "owner", "POST", live, { url });
  await fails(400, "VALIDATION_FAILED", "priya", "POST", live, { url: "http://example.com/live" });
  await ok("priya", "POST", live, { url });
  await ok("priya", "POST", live, { url });
  assert.deepEqual([await seen(), await told()], [url, 1]);
  await ok("priya", "POST", live, { url: `${url}-2` });
  assert.deepEqual([await seen(), await told()], [`${url}-2`, 2]);
}));

test("only an admin can list users, agencies and campaigns, without contact details", () => withApi(async (ok, fails) => {
  for (const kind of ["users", "agencies", "campaigns"]) {
    await fails(403, "FORBIDDEN", "owner", "GET", `/admin/${kind}`);
    const all = await ok("admin", "GET", `/admin/${kind}?limit=50`);
    assert.ok(all.items.length);
    assert.doesNotMatch(JSON.stringify(all), /phone|email|"0{9}\d"/i);

    // One row at a time gives the same rows in the same order.
    const ids = [];
    let cursor = "";
    do {
      const page = await ok("admin", "GET", `/admin/${kind}?limit=1${cursor}`);
      ids.push(...page.items.map((row) => row.id));
      cursor = page.nextCursor ? `&cursor=${page.nextCursor}` : "";
    } while (cursor && ids.length <= all.items.length);
    assert.deepEqual(ids, all.items.map((row) => row.id));
  }
  const found = (await ok("admin", "GET", "/admin/campaigns?limit=50")).items.find((c) => c.id === seeded);
  assert.ok(found.agencyName && found.applications >= 1);
}));

test("deliverables carry the campaign's post-by date to both sides", () => withApi(async (ok) => {
  const create = `/agencies/${agency}/campaigns`;
  const day = (n) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
  const { id } = await ok("owner", "POST", create, { description: "A complete test campaign description.", deliverables: "1 reel", title: "Dated", area: "Peelamedu", minPaise: 100000, maxPaise: 200000, spots: 1, deadline: day(10), postBy: day(20) });
  await ok("owner", "POST", `/campaigns/${id}/publish`);
  await ok("priya", "POST", `/campaigns/${id}/applications`, { quotePaise: 150000, availableOn: day(12), deliveryDays: 3, message: "" });
  const applied = (await ok("owner", "GET", `${create}/${id}/applications`)).items[0].id;
  for (const status of ["Shortlisted", "Selected"]) await ok("owner", "PATCH", `/applications/${applied}/status`, { status });
  for (const [who, path] of [["priya", "/me/deliverables"], ["owner", `/agencies/${agency}/deliverables`]]) {
    assert.equal((await ok(who, "GET", path)).items.find((w) => w.id === applied).postBy, day(20));
  }
}));

test("an admin verifies an Instagram username, and changing it removes the badge", () => withApi(async (ok, fails) => {
  const save = { name: "Arun", area: "Peelamedu", niche: "Lifestyle", followers: 22100, phone: "0000000002", instagram: "arun.real" };
  await ok("arun", "PUT", "/me/creator-profile", save);
  const status = async () => (await ok("arun", "GET", "/me")).creatorProfile.instagramStatus;
  const waiting = async () => (await ok("admin", "GET", "/admin/queue")).instagram;
  assert.equal(await status(), "none");

  await ok("arun", "POST", "/me/instagram-check");
  assert.equal(await status(), "waiting");
  const [ask] = await waiting();
  assert.equal(ask.handle, "arun.real");
  assert.equal(ask.code, (await ok("arun", "GET", "/me")).creatorProfile.instagramCode);
  const decide = `/admin/instagram/${ask.userId}`;
  await fails(403, "FORBIDDEN", "owner", "POST", decide, { handle: "arun.real", approve: true });
  await fails(404, "NOT_FOUND", "admin", "POST", decide, { handle: "someone.else", approve: true });
  await ok("admin", "POST", decide, { handle: "arun.real", approve: true });
  assert.deepEqual([await status(), await waiting()], ["verified", []]);
  const seen = async () => (await ok("owner", "GET", applicants)).items.find((a) => a.id !== priyaApplication).instagramVerified;
  assert.equal(await seen(), true);

  await ok("arun", "PUT", "/me/creator-profile", { ...save, instagram: "arun.other" });
  assert.deepEqual([await status(), await seen()], ["none", false]);
}));

test("a follower count is checked only until it changes", () => withApi(async (ok, fails) => {
  const save = { name: "Arun", area: "Peelamedu", niche: "Lifestyle", followers: 22100, phone: "0000000002", instagram: "arun.real" };
  await ok("arun", "PUT", "/me/creator-profile", save);
  await ok("arun", "POST", "/me/instagram-check");
  const [ask] = (await ok("admin", "GET", "/admin/queue")).instagram;
  const decide = `/admin/instagram/${ask.userId}`;
  const checked = async () => (await ok("arun", "GET", "/me")).creatorProfile.followersCheckedOn;
  await fails(404, "NOT_FOUND", "admin", "POST", decide, { handle: "arun.real", approve: true, followers: 1 });
  assert.equal(await checked(), null);
  await ok("admin", "POST", decide, { handle: "arun.real", approve: true, followers: 22100 });
  assert.match(await checked(), /^\d{4}-\d{2}-\d{2}$/);
  await ok("arun", "PUT", "/me/creator-profile", { ...save, followers: 30000 });
  assert.equal(await checked(), null);
}));

test("admins manage cities and categories, and only listed names can be chosen", () => withApi(async (ok, fails) => {
  assert.deepEqual(await ok("priya", "GET", "/options"), { categories: ["Food", "Beauty", "Fashion", "Lifestyle", "Travel", "Fitness", "Education", "Technology"], cities: ["Coimbatore", "Tirupur", "Salem", "Erode", "Chennai"] });
  await fails(403, "FORBIDDEN", "owner", "POST", "/admin/options", { kind: "city", name: "Tiruppur" });
  await fails(400, "VALIDATION_FAILED", "admin", "POST", "/admin/options", { kind: "category", name: "other" });
  await ok("admin", "POST", "/admin/options", { kind: "city", name: "Tiruppur" });
  await ok("admin", "POST", "/admin/options", { kind: "city", name: "tiruppur" });
  assert.deepEqual((await ok("priya", "GET", "/options")).cities, ["Coimbatore", "Tirupur", "Salem", "Erode", "Chennai", "Tiruppur"]);

  const fields = { description: "A complete test campaign description.", deliverables: "1 reel", title: "Listed only", area: "RS Puram", minPaise: 100000, maxPaise: 200000, spots: 1, deadline: "2099-01-01" };
  const create = `/agencies/${agency}/campaigns`;
  await fails(422, "UNKNOWN_CATEGORY", "owner", "POST", create, { ...fields, category: "Photography" });
  await fails(422, "UNKNOWN_CITY", "owner", "POST", create, { ...fields, city: "Madurai" });
  const draft = await ok("owner", "POST", create, { ...fields, category: "Food", city: "Tiruppur" });

  // Removing a name keeps it on work already saved.
  await ok("admin", "POST", "/admin/options/remove", { kind: "city", name: "Tiruppur" });
  await fails(404, "NOT_FOUND", "admin", "POST", "/admin/options/remove", { kind: "city", name: "Tiruppur" });
  await ok("owner", "PATCH", `/campaigns/${draft.id}`, { title: "Still editable", city: "Tiruppur" });
  await fails(422, "UNKNOWN_CITY", "owner", "POST", create, { ...fields, city: "Tiruppur" });

  const found = await ok("admin", "GET", "/admin/campaigns?q=still%20edit");
  assert.deepEqual(found.items.map((c) => c.title), ["Still editable"]);
  assert.deepEqual((await ok("admin", "GET", "/admin/campaigns?q=%25")).items, []);
}));

test("an admin takes a campaign down, and everyone involved is told", () => withApi(async (ok, fails) => {
  const create = `/agencies/${agency}/campaigns`;
  const { id } = await ok("owner", "POST", create, { description: "A complete test campaign description.", deliverables: "1 reel", title: "Bad one", area: "Peelamedu", minPaise: 100000, maxPaise: 200000, spots: 2, deadline: "2099-01-01" });
  const remove = `/admin/campaigns/${id}/remove`;
  await fails(409, "INVALID_TRANSITION", "admin", "POST", remove);
  await ok("owner", "POST", `/campaigns/${id}/publish`);
  await ok("priya", "POST", `/campaigns/${id}/applications`, { quotePaise: 150000 });
  await ok("priya", "POST", `/campaigns/${id}/join`);
  await fails(403, "FORBIDDEN", "owner", "POST", remove);
  await ok("admin", "POST", remove);
  await fails(409, "INVALID_TRANSITION", "admin", "POST", remove);

  assert.ok(!(await ok("priya", "GET", "/campaigns?limit=50")).items.some((c) => c.id === id));
  assert.equal((await ok("priya", "GET", "/me/applications")).items.find((a) => a.campaignId === id).status, "Closed");
  await fails(409, "CAMPAIGN_CLOSED", "priya", "POST", `/campaigns/${id}/posts`, { type: "discussion", body: "Hello" });
  const notices = (await ok("owner", "GET", "/me/notifications")).items;
  assert.ok(notices.some((n) => n.kind === "campaign.removed" && n.campaignTitle === "Bad one"));
  assert.equal((await ok("owner", "GET", create)).items.find((c) => c.id === id).removed, true);
}));

test("an admin features a published campaign, and stops", () => withApi(async (ok, fails) => {
  const { id } = await ok("owner", "POST", `/agencies/${agency}/campaigns`, { description: "A complete test campaign description.", deliverables: "1 reel", title: "Star one", area: "Peelamedu", minPaise: 100000, maxPaise: 200000, spots: 2, deadline: "2099-01-01" });
  const feature = `/admin/campaigns/${id}/feature`;
  const listed = async () => (await ok("priya", "GET", "/campaigns?limit=50")).items.find((c) => c.id === id);
  await fails(409, "INVALID_TRANSITION", "admin", "POST", feature, { featured: true });
  await ok("owner", "POST", `/campaigns/${id}/publish`);
  assert.equal((await listed()).featured, false);
  await fails(403, "FORBIDDEN", "owner", "POST", feature, { featured: true });
  await ok("admin", "POST", feature, { featured: true });
  assert.equal((await listed()).featured, true);
  await ok("admin", "POST", feature, { featured: false });
  assert.equal((await listed()).featured, false);
}));
