// Throwaway in-memory database for local development and tests. Everything is lost on restart.
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as s from "./schema.ts";
import { ids, seed } from "./seed.ts";

export const localUsers: Record<string, string> = {
  priya: ids.priya!, arun: ids.arun!, meena: "00000000-0000-4000-8000-000000000101",
  admin: "00000000-0000-4000-8000-000000000102", newcomer: "00000000-0000-4000-8000-000000000103", owner: ids.owner!, viewer: ids.viewer!, outsider: ids.outsider!,
  // No profile and no agency, so this user can accept a legacy PR invite in tests.
  pr: "00000000-0000-4000-8000-000000000104",
};
export const localIds = { agency: ids.agency!, campaign: ids.campaign!, draft: ids.draft! };

/** `demo` adds two more open campaigns for trying the screens; tests leave it off. */
export async function createLocalDb(demo = false) {
  const client = new PGlite();
  const db = drizzle(client);
  // Works from both src/ and dist/.
  await migrate(db, { migrationsFolder: fileURLToPath(new URL("../migrations", import.meta.url)) });
  await seedSample(db, demo);
  return { db, close: () => client.close() };
}

/** Invented sample data for local use and for a development database. */
export async function seedSample(db: Pick<PgDatabase<PgQueryResultHKT>, "insert" | "update">, demo = false) {
  await seed(db);
  // A creator with no application yet, so applying can be tried.
  await db.insert(s.users).values({ id: localUsers.meena!, name: "Meena (sample)" });
  await db.insert(s.userContacts).values({ userId: localUsers.meena!, phone: "0000000003" });
  await db.insert(s.creatorProfiles).values({ userId: localUsers.meena!, area: "Saibaba Colony", niche: "Beauty", followers: 8300, instagram: "meena.sample", igVerified: "meena.sample" });
  await db.insert(s.users).values({ id: localUsers.admin!, name: "Sample Admin" });
  await db.insert(s.platformAdmins).values({ userId: localUsers.admin! });
  // Keep sample deadlines in the future whenever this is run.
  const deadline = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);
  for (const id of [localIds.campaign, localIds.draft]) await db.update(s.campaigns).set({ deadline }).where(eq(s.campaigns.id, id));
  const more = { area: "Race Course", spots: 2, deadline, status: "published" as const };
  if (demo) await db.insert(s.campaigns).values([
    { ...more, id: "00000000-0000-4000-8000-000000000201", agencyId: ids.other!, title: "Salon Makeover Series", category: "Beauty", deliverables: "2 Reels", minPaise: 400000, maxPaise: 600000 },
    { ...more, id: "00000000-0000-4000-8000-000000000202", agencyId: ids.agency!, title: "Weekend Fashion Edit", category: "Fashion", deliverables: "1 Reel + 1 Post", area: "Peelamedu", minPaise: 200000, maxPaise: 350000 },
  ]);
  if (demo) await db.insert(s.applications).values({ campaignId: "00000000-0000-4000-8000-000000000202", creatorId: ids.arun!, quotePaise: 300000, status: "Selected" });
  if (demo) await db.insert(s.notifications).values({ userId: ids.priya!, kind: "application.Selected", entityId: ids.application! });
}
