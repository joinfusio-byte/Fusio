const test = require("node:test");
const assert = require("node:assert");
const { saveError } = require("@fusio/db/ops");
const { createApp } = require("../dist/create-app.js");
const { devContext } = require("../dist/context.js");

test("the alert check fails once a server error is recorded", async () => {
  const context = await devContext({ NODE_ENV: "test", DEV_LOGIN: "1" });
  const app = await createApp(false, context);
  await app.listen(0, "127.0.0.1");
  try {
    const url = `${await app.getUrl()}/health/errors`;
    assert.equal((await fetch(url)).status, 200);
    await saveError(context.db, { requestId: "test", name: "Error", path: "/private-path" });
    const res = await fetch(url);
    const text = await res.text();
    assert.equal(res.status, 503);
    assert.ok(!text.includes("private-path"));
  } finally {
    await app.close();
    await context.close();
  }
});
