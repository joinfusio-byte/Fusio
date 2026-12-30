const test = require("node:test");
const assert = require("node:assert");
const { createApp } = require("../dist/create-app.js");
const { devContext } = require("../dist/context.js");

const seeded = "00000000-0000-4000-8000-000000000008";
const meena = "00000000-0000-4000-8000-000000000101";
const sheet = `/campaigns/${seeded}/pr`;
const terms = { commissionBps: 1000, budgetPaise: 2000000 };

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
      body: body && JSON.stringify(body),
    });
    return { status: res.status, body: await res.json() };
  };
  const ok = async (...request) => {
    const res = await call(...request);
    assert.ok(res.status < 300, `${request[0]} ${request[1]} ${request[2]}: ${JSON.stringify(res.body)}`);
    return res.body;
  };
  const fails = async (status, code, ...request) => {
    const res = await call(...request);
    assert.deepEqual([res.status, res.body.error?.code], [status, code], `${request[0]} ${request[1]} ${request[2]}`);
  };
  try {
    await run({ ok, fails });
  } finally {
    await app.close();
    await context.close();
  }
}
/** Turns PR on and signs the sample PR in through an invite. */
async function join(ok) {
  await ok("owner", "PUT", sheet, { on: true });
  const { token } = await ok("owner", "POST", `${sheet}/invite`, terms);
  await ok("pr", "POST", "/pr/accept", { token });
  return token;
}

test("PR routes refuse everyone without the right role", () => withApi(async ({ ok, fails }) => {
  await fails(401, "UNAUTHENTICATED", null, "GET", sheet);
  await fails(404, "NOT_FOUND", "priya", "GET", sheet);
  await fails(404, "NOT_FOUND", "outsider", "PUT", sheet, { on: true });
  await fails(403, "FORBIDDEN", "viewer", "PUT", sheet, { on: true });
  await fails(409, "PR_OFF", "owner", "POST", `${sheet}/invite`, terms);
  await ok("owner", "PUT", sheet, { on: true });
  const { token } = await ok("owner", "POST", `${sheet}/invite`, terms);
  await fails(409, "PR_OWN_ACCOUNT", "priya", "POST", "/pr/accept", { token });
  await ok("pr", "POST", "/pr/accept", { token });
  await fails(404, "INVITE_INVALID", "pr", "POST", "/pr/accept", { token });
  await fails(409, "PR_ACCOUNT", "pr", "POST", "/agencies", { name: "Second role" });
  await ok("viewer", "GET", sheet);
  await fails(403, "FORBIDDEN", "viewer", "POST", `${sheet}/rows`, { instagram: "someone" });
  await fails(403, "FORBIDDEN", "owner", "POST", `${sheet}/rows`, { instagram: "someone" });
  await fails(403, "FORBIDDEN", "pr", "PATCH", `${sheet}/assignment`, terms);
  await fails(403, "FORBIDDEN", "pr", "POST", `${sheet}/confirm`);
  await ok("owner", "DELETE", `${sheet}/assignment`);
  await fails(404, "NOT_FOUND", "pr", "GET", sheet);
  await fails(404, "NOT_FOUND", "pr", "GET", `${sheet}/export`);
  assert.deepEqual((await ok("pr", "GET", "/pr")).items, []);
}));

test("PR input is checked, no phone numbers go out and the flow reaches Selected", () => withApi(async ({ ok, fails }) => {
  await join(ok);
  await fails(400, "VALIDATION_FAILED", "owner", "PATCH", `${sheet}/assignment`, { ...terms, commissionBps: 10001 });
  for (const bad of [{ instagram: "bad name!" }, { instagram: "fine", link: "http://example.com" }, { instagram: "fine", decision: "approved" }])
    await fails(400, "VALIDATION_FAILED", "pr", "POST", `${sheet}/rows`, bad);
  const found = await ok("pr", "GET", `${sheet}/lookup?instagram=meena.sample`);
  assert.equal(found.items[0].creatorId, meena);
  const row = await ok("pr", "POST", `${sheet}/rows`, { instagram: "meena.sample", creatorId: meena, quotePaise: 150000 });
  await ok("pr", "POST", `${sheet}/rows`, { instagram: "not.on.fusio", name: "Outside", notes: "=1+1", quotePaise: 100000 });
  await fails(409, "DUPLICATE_ROW", "pr", "POST", `${sheet}/rows`, { instagram: "@Meena.Sample" });
  assert.equal((await ok("pr", "POST", `${sheet}/send`)).sent, 2);
  assert.doesNotMatch(JSON.stringify([found, await ok("pr", "GET", sheet)]), /phone|"000000000\d"/);
  assert.ok((await ok("pr", "GET", `${sheet}/export`)).csv.includes(`"'=1+1"`));
  await fails(409, "PRICE_CHANGED", "owner", "PATCH", `${sheet}/rows/${row.id}/review`, { decision: "approved", quotePaise: 1 });
  await ok("owner", "PATCH", `${sheet}/rows/${row.id}/review`, { decision: "approved", quotePaise: 150000 });
  assert.equal((await ok("owner", "POST", `${sheet}/confirm`)).waiting, 1);
  await ok("meena", "POST", `/campaigns/${seeded}/applications`, { quotePaise: 150000, acceptedTerms: true });
  assert.equal((await ok("owner", "POST", `${sheet}/confirm`)).selected, 1);
}));
