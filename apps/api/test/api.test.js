const test = require("node:test");
const assert = require("node:assert");
const { createApp } = require("../dist/create-app.js");
const { readEnv } = require("../dist/env.js");

test("environment is validated", () => {
  assert.equal(readEnv({}).PORT, 4000);
  assert.throws(() => readEnv({ PORT: "abc" }), /PORT/);
  assert.throws(() => readEnv({ NODE_ENV: "prod" }), /NODE_ENV/);
});

test("health works and unknown routes use the error envelope", async () => {
  const app = await createApp(false);
  await app.listen(0, "127.0.0.1");
  try {
    const url = await app.getUrl();
    const ok = await fetch(`${url}/health`);
    assert.deepEqual(await ok.json(), { status: "ok" });
    assert.ok(ok.headers.get("x-request-id"));
    assert.equal(ok.headers.get("x-powered-by"), null);
    assert.equal(ok.headers.get("x-content-type-options"), "nosniff");
    assert.equal(ok.headers.get("referrer-policy"), "no-referrer");
    assert.equal(ok.headers.get("x-frame-options"), "DENY");
    // The old diagnostic that echoed the caller's address is gone.
    assert.equal((await fetch(`${url}/health/address`)).status, 404);
    const missing = await fetch(`${url}/nope?phone=1`);
    assert.equal(missing.status, 404);
    const { error } = await missing.json();
    assert.equal(error.code, "NOT_FOUND");
    assert.equal(error.message, "Not found.");
    assert.equal(error.details.requestId, missing.headers.get("x-request-id"));
  } finally {
    await app.close();
  }
});

test("requests over the limit are refused until the next minute", () => {
  const { rateLimit } = require("../dist/limit.js");
  let time = 0;
  const limit = rateLimit(() => "u1", 5, 2, () => time);
  const send = () => {
    let status = 200;
    limit({ method: "POST", headers: {}, socket: {} }, { writeHead: (code) => { status = code; }, end() {}, getHeader() {} }, () => {});
    return status;
  };
  assert.deepEqual([send(), send(), send()], [200, 200, 429]);
  time = 60_000;
  assert.equal(send(), 200);
});
