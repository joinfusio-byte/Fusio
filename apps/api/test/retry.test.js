const test = require("node:test");
const assert = require("node:assert");
const { createApp } = require("../dist/create-app.js");
const { devContext } = require("../dist/context.js");

const agency = "00000000-0000-4000-8000-000000000006";
const deadline = new Date(Date.now() + 10 * 86_400_000).toISOString().slice(0, 10);
const campaign = { description: "A complete test campaign description.", deliverables: "1 reel", title: "Retry week", area: "Peelamedu", minPaise: 100000, maxPaise: 200000, spots: 1, deadline };

test("sending a create twice with one key makes one campaign", async () => {
  const context = await devContext({ NODE_ENV: "test", DEV_LOGIN: "1" });
  const app = await createApp(false, context);
  await app.listen(0, "127.0.0.1");
  const url = `${await app.getUrl()}/agencies/${agency}/campaigns`;
  const send = async (key, body) => {
    const res = await fetch(url, { method: "POST", headers: { "x-dev-user": "owner", "content-type": "application/json", "idempotency-key": key }, body: JSON.stringify(body) });
    return { status: res.status, body: await res.json() };
  };
  try {
    const key = "11111111-1111-4111-8111-111111111111";
    const first = await send(key, campaign);
    const again = await send(key, campaign);
    assert.deepEqual([first.status, again.status], [201, 201]);
    assert.equal(again.body.id, first.body.id);
    const changed = await send(key, { ...campaign, title: "Other" });
    assert.deepEqual([changed.status, changed.body.error.code], [422, "KEY_REUSED"]);
    const fresh = await send("22222222-2222-4222-8222-222222222222", campaign);
    assert.notEqual(fresh.body.id, first.body.id);
  } finally {
    await app.close();
    await context.close();
  }
});
