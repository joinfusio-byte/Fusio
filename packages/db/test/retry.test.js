import test from "node:test";
import assert from "node:assert";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { claimRequest, finishRequest, releaseRequest } from "../src/ops.ts";

const db = drizzle(new PGlite());
await migrate(db, { migrationsFolder: fileURLToPath(new URL("../migrations", import.meta.url)) });
const user = "00000000-0000-4000-8000-000000000001";
const other = "00000000-0000-4000-8000-000000000002";

test("a retry key runs work once, then repeats the answer", async () => {
  assert.equal((await claimRequest(db, user, "a", "x")).state, "new");
  assert.equal((await claimRequest(db, user, "a", "x")).state, "busy");
  await finishRequest(db, user, "a", { id: "1" });
  assert.deepEqual(await claimRequest(db, user, "a", "x"), { state: "done", response: { id: "1" } });
  assert.equal((await claimRequest(db, user, "a", "y")).state, "mismatch");
  assert.equal((await claimRequest(db, other, "a", "x")).state, "new");
});

test("failed, stuck and old requests can run again", async () => {
  await claimRequest(db, user, "b", "x");
  await releaseRequest(db, user, "b");
  assert.equal((await claimRequest(db, user, "b", "x")).state, "new");
  assert.equal((await claimRequest(db, user, "b", "x", Date.now() + 6 * 60_000)).state, "new");
  await finishRequest(db, user, "b", { ok: true });
  assert.equal((await claimRequest(db, user, "b", "x", Date.now() + 25 * 3_600_000)).state, "new");
});
