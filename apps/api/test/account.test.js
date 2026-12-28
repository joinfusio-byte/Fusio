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
