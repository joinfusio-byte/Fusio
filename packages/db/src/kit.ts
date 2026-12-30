// Media kit: a public page a creator turns on. It never reads contact details.
import { randomBytes } from "node:crypto";
import { and, eq, isNull } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { StatusError } from "./applications.ts";
import { followersChecked, photoKey } from "./campaigns.ts";
import { passport } from "./passport.ts";
import * as s from "./schema.ts";

type Db = PgDatabase<PgQueryResultHKT>;

async function current(db: Db, userId: string, lock = false) {
  const query = db.select({ code: s.creatorProfiles.kitCode }).from(s.creatorProfiles).where(eq(s.creatorProfiles.userId, userId));
  const [profile] = lock ? await query.for("update") : await query;
  if (!profile) throw new StatusError("PROFILE_REQUIRED");
  return profile.code;
}
export async function kitStatus(db: Db, userId: string) {
  return { code: await current(db, userId) };
}

/** "on" keeps an existing link. "new" replaces it, so the old one stops working. "off" removes it. */
export function setKit(db: Db, userId: string, action: "on" | "new" | "off") {
  return db.transaction(async (tx) => {
    const had = await current(tx, userId, true);
    if (action === "new" && !had) throw new StatusError("INVALID_TRANSITION");
    const code = action === "off" ? null : action === "on" && had ? had : randomBytes(12).toString("base64url");
    if (code === had) return { code };
    await tx.update(s.creatorProfiles).set({ kitCode: code }).where(eq(s.creatorProfiles.userId, userId));
    await tx.insert(s.auditLogs).values({ actorId: userId, action: `kit.${action}`, entityId: userId });
    return { code };
  });
}

// A chat or phone link would give away the number.
const showsPhone = /^(tel:|https:\/\/([a-z0-9-]+\.)*(wa\.me|whatsapp\.com)(\/|\?|#|:|$))/i;

/** What anyone with the link sees. Off, deleted and suspended all answer like a missing page. */
export async function publicKit(db: Db, code: string) {
  const [row] = await db.select({
    creatorId: s.users.id, name: s.users.name, area: s.creatorProfiles.area, niche: s.creatorProfiles.niche, followers: s.creatorProfiles.followers, followersCheckedOn: followersChecked,
    syncedAt: s.creatorProfiles.igSyncedAt, avgViews: s.creatorProfiles.avgViews, engagementRate: s.creatorProfiles.engagementRate,
    portfolio: s.creatorProfiles.portfolio, photoAt: s.creatorProfiles.photoAt, reelPaise: s.creatorProfiles.reelPaise, storyPaise: s.creatorProfiles.storyPaise, postPaise: s.creatorProfiles.postPaise,
  }).from(s.creatorProfiles).innerJoin(s.users, eq(s.users.id, s.creatorProfiles.userId))
    .where(and(eq(s.creatorProfiles.kitCode, code), isNull(s.users.deletedAt), isNull(s.users.suspendedAt)));
  if (!row) throw new StatusError("NOT_FOUND");
  const { creatorId, reelPaise, storyPaise, postPaise, photoAt, portfolio, syncedAt, avgViews, engagementRate, ...shown } = row;
  const rates = [reelPaise, storyPaise, postPaise].filter((n): n is number => n !== null);
  // The creator's own view of ratings, so the link cannot show a review before they are allowed to see it.
  const { summary } = await passport(db, creatorId, "creator");
  // Views and engagement show only when they came from Instagram.
  return { ...shown, ...(syncedAt ? { avgViews, engagementRate } : {}), portfolio: portfolio.split("\n").filter((url) => url && !showsPhone.test(url)), fromPaise: rates.length ? Math.min(...rates) : null, photoKey: photoAt ? photoKey(creatorId) : null, summary };
}
