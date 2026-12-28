import test from "node:test";
import assert from "node:assert";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { changeStatus } from "../src/applications.ts";
import * as s from "../src/schema.ts";
import { ids, seed } from "../src/seed.ts";

const db = drizzle(new PGlite());
await migrate(db, { migrationsFolder: fileURLToPath(new URL("../migrations", import.meta.url)) });
await seed(db);
const move = (who, to, app = "arunApplication", reason) => changeStatus(db, ids[who], ids[app], to, reason);
const code = (c) => (e) => e.code === c;

test("permissions, limit, history and audit", async () => {
  await assert.rejects(move("outsider", "Shortlisted"), code("NOT_FOUND"));
  await assert.rejects(move("viewer", "Shortlisted"), code("INVALID_TRANSITION"));
  await assert.rejects(move("owner", "Selected"), code("INVALID_TRANSITION"));
  await move("owner", "Shortlisted");
  await db.update(s.campaigns).set({ spots: 1 }).where(eq(s.campaigns.id, ids.campaign));
  await assert.rejects(move("owner", "Selected"), code("NO_SPOTS"));
  await assert.rejects(move("priya", "Cancelled", "application"), code("REASON_REQUIRED"));
  await move("priya", "Cancelled", "application", "Unwell");
  await move("owner", "Selected");
  assert.equal((await db.select().from(s.applicationStatusHistory)).length, 3);
  assert.equal((await db.select().from(s.auditLogs)).length, 3);
});
