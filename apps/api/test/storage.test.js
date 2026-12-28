const test = require("node:test");
const assert = require("node:assert");
const { presign, photoStore } = require("../dist/storage.js");

test("the signature matches the example published by AWS", () => {
  const url = presign({ method: "GET", host: "examplebucket.s3.amazonaws.com", path: "/test.txt", accessKeyId: "AKIAIOSFODNN7EXAMPLE",
    secret: "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY", region: "us-east-1", expires: 86400, now: new Date("2013-05-24T00:00:00Z") });
  assert.ok(url.endsWith("X-Amz-Signature=aeeed9bbccd4d02ee5c0109b86d86835f995330da4c265957d157751f604d404"));
});

test("photos are off without settings, and a partial set is refused", () => {
  assert.equal(photoStore({}), undefined);
  assert.throws(() => photoStore({ R2_BUCKET: "x" }), /missing/);
});
