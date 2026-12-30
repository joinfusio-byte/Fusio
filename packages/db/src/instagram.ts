// The official Instagram connection. Figures are copied to the creator profile, so every screen shows the same ones.
import { eq } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { StatusError } from "./applications.ts";
import { requireAdmin, requireProfile } from "./campaigns.ts";
import * as s from "./schema.ts";

type Db = PgDatabase<PgQueryResultHKT>;
export type Figures = { followers: number; avgViews: number | null; engagementRate: number | null };
export type Account = { igId: string; username: string; tokenEnc: string; tokenExpiresAt: Date | null };

export const assertAdmin = (db: Db, userId: string) => requireAdmin(db, userId);
export const assertCreator = (db: Db, userId: string) => requireProfile(db, userId);

export async function instagramLink(db: Db, userId: string) {
  const [link] = await db.select().from(s.instagramLinks).where(eq(s.instagramLinks.userId, userId));
  if (!link) return null;
  const [profile] = await db.select({ followers: s.creatorProfiles.followers, avgViews: s.creatorProfiles.avgViews, engagementRate: s.creatorProfiles.engagementRate, syncedAt: s.creatorProfiles.igSyncedAt }).from(s.creatorProfiles).where(eq(s.creatorProfiles.userId, userId));
  return { ...link, ...profile! };
}

/** Saves the account and its figures together, so a connection never shows without real numbers. */
export function connectInstagram(db: Db, userId: string, account: Account, figures: Figures) {
  return db.transaction(async (tx) => {
    await requireProfile(tx, userId);
    const [other] = await tx.select({ userId: s.instagramLinks.userId }).from(s.instagramLinks).where(eq(s.instagramLinks.igId, account.igId));
    if (other && other.userId !== userId) throw new StatusError("INSTAGRAM_TAKEN");
    const link = { ...account, needsReconnect: false, connectedAt: new Date() };
    await tx.insert(s.instagramLinks).values({ userId, ...link }).onConflictDoUpdate({ target: s.instagramLinks.userId, set: link });
    // Signing in on Instagram proves the username. No admin check of the follower count is claimed.
    await tx.update(s.creatorProfiles).set({ ...figures, instagram: account.username, igVerified: account.username, igRequested: null, igFollowers: null, igCheckedAt: null, igSyncedAt: new Date() }).where(eq(s.creatorProfiles.userId, userId));
    await tx.insert(s.auditLogs).values({ actorId: userId, action: "instagram.connected", entityId: userId });
  });
}

export function syncInstagram(db: Db, userId: string, figures: Figures) {
  return db.transaction(async (tx) => {
    const [link] = await tx.update(s.instagramLinks).set({ needsReconnect: false }).where(eq(s.instagramLinks.userId, userId)).returning({ username: s.instagramLinks.username });
    // Disconnected while Instagram was answering.
    if (!link) throw new StatusError("NOT_FOUND");
    await tx.update(s.creatorProfiles).set({ ...figures, igSyncedAt: new Date() }).where(eq(s.creatorProfiles.userId, userId));
  });
}

export async function markReconnect(db: Db, userId: string) {
  await db.update(s.instagramLinks).set({ needsReconnect: true }).where(eq(s.instagramLinks.userId, userId));
}

/** Deletes the saved access. The last figures stay on the profile and are shown as self-reported. */
export function disconnectInstagram(db: Db, userId: string) {
  return db.transaction(async (tx) => {
    const [gone] = await tx.delete(s.instagramLinks).where(eq(s.instagramLinks.userId, userId)).returning({ userId: s.instagramLinks.userId });
    if (!gone) return;
    await tx.update(s.creatorProfiles).set({ igSyncedAt: null }).where(eq(s.creatorProfiles.userId, userId));
    await tx.insert(s.auditLogs).values({ actorId: userId, action: "instagram.disconnected", entityId: userId });
  });
}
