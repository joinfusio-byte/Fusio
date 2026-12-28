const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const { createApp } = require("../dist/create-app.js");
const { authContext } = require("../dist/context.js");
const { readEnv } = require("../dist/env.js");

test("only https or this computer for the sign-in address", () => {
  assert.throws(() => readEnv({ SUPABASE_URL: "http://example.com" }), /https/);
  assert.equal(readEnv({ SUPABASE_URL: "https://x.supabase.co/" }).SUPABASE_URL, "https://x.supabase.co");
});

test("a real token signs in; anything else does not", async () => {
  const { generateKeyPair, exportJWK, SignJWT } = await import("jose");
  const good = await generateKeyPair("ES256");
  const bad = await generateKeyPair("ES256");
  const jwk = { ...(await exportJWK(good.publicKey)), kid: "k1", alg: "ES256" };
  const keys = http.createServer((_req, res) => res.end(JSON.stringify({ keys: [jwk] })));
  await new Promise((done) => keys.listen(0, "127.0.0.1", done));
  const url = `http://127.0.0.1:${keys.address().port}`;
  const context = await authContext({ NODE_ENV: "test", SUPABASE_URL: url });
  const app = await createApp(false, context);
  await app.listen(0, "127.0.0.1");
  const token = ({ key = good.privateKey, aud = "authenticated", exp = "5m", claims = {} } = {}) =>
    new SignJWT(claims).setProtectedHeader({ alg: "ES256", kid: "k1" }).setSubject("11111111-1111-4111-8111-111111111111").setIssuer(`${url}/auth/v1`).setAudience(aud).setExpirationTime(exp).sign(key);
  const me = async (headers) => fetch(`${await app.getUrl()}/me`, { headers });
  try {
    const ok = await me({ authorization: `Bearer ${await token()}` });
    assert.equal(ok.status, 200);
    const body = await ok.json();
    assert.deepEqual([body.name, body.creatorProfile, body.agencies], ["New user", null, []]);
    for (const wrong of [{ key: bad.privateKey }, { aud: "anon" }, { exp: Math.floor(Date.now() / 1000) - 60 }, { claims: { is_anonymous: true } }]) {
      assert.equal((await me({ authorization: `Bearer ${await token(wrong)}` })).status, 401);
    }
    assert.equal((await me({ "x-dev-user": "owner" })).status, 401);
    assert.equal((await me({})).status, 401);
  } finally {
    await app.close();
    await context.close();
    keys.close();
  }
});
