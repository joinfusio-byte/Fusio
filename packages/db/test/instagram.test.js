import test from "node:test";
import assert from "node:assert";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { exportAccount } from "../src/account.ts";
import { connectInstagram, disconnectInstagram, instagramLink } from "../src/instagram.ts";
import { publicKit, setKit } from "../src/kit.ts";
import * as s from "../src/schema.ts";
import { ids, seed } from "../src/seed.ts";

const db = drizzle(new PGlite());
await migrate(db, { migrationsFolder: fileURLToPath(new URL("../migrations", import.meta.url)) });
await seed(db);
const { owner, priya } = ids;
const account = { igId: "1", username: "priya.real", tokenEnc: "secret-token", tokenExpiresAt: null };
const figures = { followers: 15000, avgViews: 9000, engagementRate: 4.2 };

test("synced figures are labelled, exported without the token, and become self-reported on disconnect", async () => {
  await assert.rejects(connectInstagram(db, owner, account, figures), (e) => e.code === "PROFILE_REQUIRED");
  await connectInstagram(db, priya, account, figures);
  assert.equal((await instagramLink(db, priya)).followers, 15000);
  const { code } = await setKit(db, priya, "on");
  const kit = await publicKit(db, code);
  assert.match(kit.followersCheckedOn, /^sync:\d{4}-\d{2}-\d{2}$/);
  assert.equal(kit.avgViews, 9000);
  assert.ok(!JSON.stringify(await exportAccount(db, priya)).includes("secret-token"));
  await disconnectInstagram(db, priya);
  assert.equal(await instagramLink(db, priya), null);
  const [profile] = await db.select().from(s.creatorProfiles).where(eq(s.creatorProfiles.userId, priya));
  assert.equal(profile.igSyncedAt, null);
  assert.equal((await publicKit(db, code)).avgViews, undefined);
});
