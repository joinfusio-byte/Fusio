// Campaign and application reads and writes used by the API.
// actorId must come from the verified login, never from the request body.
import { and, asc, count, desc, eq, gte, ilike, inArray, isNotNull, isNull, ne, sql, or } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { isPr, dueOn, FILLED, notifyAgency, record, StatusError, todayIn } from "./applications.ts";
import { setTargets } from "./circles.ts";
import type { AgencyRole } from "./rules.ts";
import { recentErrors } from "./ops.ts";
import { passport } from "./passport.ts";
import * as s from "./schema.ts";

type Db = PgDatabase<PgQueryResultHKT>;
type Page = { cursor?: string; limit: number };
type Search = Page & { q?: string };
// The search words are plain text, so pattern characters in them are escaped.
const like = (q: string) => `%${q.replace(/[\\%_]/g, "\\$&")}%`;
type Fields = { payType?: "paid" | "barter" | "mixed"; barter?: string; title: string; area: string; minPaise: number; maxPaise: number; spots: number; deadline: string; category?: string; deliverables?: string; minFollowers?: number; maxFollowers?: number | null; description?: string; city?: string; visitOn?: string | null; postBy?: string | null; submitBy?: string | null; usageRights?: string; payWithinDays?: number | null; prOn?: boolean; circleIds?: string[] };

const EDITORS: AgencyRole[] = ["owner", "admin", "member"];
const MANAGERS: AgencyRole[] = ["owner", "admin"];

// Campaign deadlines are set in India, and a deadline day is still open.
export { todayIn };

const becomeUser = async (tx: Db, userId: string | null) => {
  await tx.execute(sql`select set_config('app.user_id', ${userId ?? ""}, true)`);
  await tx.execute(sql`set local role app_user`);
};
/** Runs reads as the restricted role, so row rules apply on top of the checks here. */
const asUser = <T>(db: Db, userId: string | null, run: (tx: Db) => Promise<T>) =>
  db.transaction(async (tx) => {
    await becomeUser(tx, userId);
    return run(tx);
  });

const paged = <T extends { id: string }>(rows: T[], limit: number) => ({
  items: rows.slice(0, limit),
  nextCursor: rows.length > limit ? rows[limit - 1]!.id : null,
});

// Column names are written out so that each subquery refers to the outer row.
const average = (match: ReturnType<typeof sql>) => sql<number | null>`(select round(avg(r.rating), 1)::float8 from reviews r where ${match} and r.removed_at is null)`;
const total = (match: ReturnType<typeof sql>) => sql<number>`(select count(*)::int from reviews r where ${match} and r.removed_at is null)`;
const agencyReviews = sql`r.agency_id = "campaigns"."agency_id" and r.by_agency = false`;
const creatorReviews = sql`r.creator_id = "applications"."creator_id" and r.by_agency = true`;
/** What the other side wrote about an application. withReviews decides whether it may be shown. */
const reviewOf = (mine: boolean) => ({
  receivedRating: sql<number | null>`(select r.rating from reviews r where r.removed_at is null and r.application_id = "applications"."id" and r.by_agency = ${!mine})`,
  receivedComment: sql<string | null>`(select r.comment from reviews r where r.removed_at is null and r.application_id = "applications"."id" and r.by_agency = ${!mine})`,
});

/**
 * The other side's review shows only after your own, to discourage retaliation. A review an admin removed still counts
 * as written. Row rules hide removed reviews, so call this outside asUser, with rows that the user was allowed to read.
 */
async function withReviews<T extends { id: string; receivedRating: number | null; receivedComment: string | null }>(db: Db, mine: boolean, rows: T[]) {
  const written = rows.length ? await db.select({ id: s.reviews.applicationId }).from(s.reviews).where(and(inArray(s.reviews.applicationId, rows.map((r) => r.id)), eq(s.reviews.byAgency, mine))) : [];
  const done = new Set(written.map((r) => r.id));
  return rows.map((row) => (done.has(row.id) ? { ...row, reviewed: true } : { ...row, reviewed: false, receivedRating: null, receivedComment: null }));
}

// Verified only while the saved username is the one an admin checked, so changing it removes the badge.
const igVerified = sql<boolean>`coalesce("creator_profiles"."instagram" <> '' and "creator_profiles"."ig_verified" = "creator_profiles"."instagram", false)`;
/** The day an admin saw this follower count, or "sync:" and the day it was synced from Instagram. Empty when self-reported. */
export const followersChecked = sql<string | null>`case when "creator_profiles"."ig_synced_at" is not null then 'sync:' || to_char("creator_profiles"."ig_synced_at" at time zone 'Asia/Kolkata', 'YYYY-MM-DD') when "creator_profiles"."instagram" <> '' and "creator_profiles"."ig_verified" = "creator_profiles"."instagram" and "creator_profiles"."ig_followers" = "creator_profiles"."followers" then to_char("creator_profiles"."ig_checked_at" at time zone 'Asia/Kolkata', 'YYYY-MM-DD') end`;
/** What the creator puts in their Instagram bio. It is not secret: only the account's owner can put it there. */
export const instagramCode = (userId: string) => `fusio-${userId.replaceAll("-", "").slice(-10)}`;

const portfolioColumns = {
  bio: s.creatorProfiles.bio, portfolio: s.creatorProfiles.portfolio, languages: s.creatorProfiles.languages,
  avgViews: s.creatorProfiles.avgViews, engagementRate: s.creatorProfiles.engagementRate,
  reelPaise: s.creatorProfiles.reelPaise, storyPaise: s.creatorProfiles.storyPaise, postPaise: s.creatorProfiles.postPaise,
};

const campaignColumns = {
  agencyRating: average(agencyReviews), agencyReviews: total(agencyReviews),
  id: s.campaigns.id, agencyId: s.campaigns.agencyId, prOwnerId: s.campaigns.prOwnerId, visibility: s.campaigns.visibility,
  agencyName: sql<string>`coalesce("agencies"."name", (select u.name from users u where u.id = "campaigns"."pr_owner_id"))`, title: s.campaigns.title, area: s.campaigns.area,
  coverAt: s.campaigns.coverAt, logoAt: s.agencies.logoAt,
  minPaise: s.campaigns.minPaise, maxPaise: s.campaigns.maxPaise, spots: s.campaigns.spots, deadline: s.campaigns.deadline, status: s.campaigns.status,
  category: s.campaigns.category, deliverables: s.campaigns.deliverables, minFollowers: s.campaigns.minFollowers, maxFollowers: s.campaigns.maxFollowers, description: s.campaigns.description,
  city: s.campaigns.city, visitOn: s.campaigns.visitOn, postBy: s.campaigns.postBy, submitBy: s.campaigns.submitBy,
  usageRights: s.campaigns.usageRights, payWithinDays: s.campaigns.payWithinDays,
  payType: s.campaigns.payType, barter: s.campaigns.barter,
  featured: sql<boolean>`"campaigns"."featured_at" is not null`,
};

export function listCampaigns(db: Db, page: Page & { area?: string }, today = todayIn()) {
  return asUser(db, null, async (tx) => {
    const rows = await tx.select(campaignColumns).from(s.campaigns).leftJoin(s.agencies, eq(s.agencies.id, s.campaigns.agencyId))
      .where(and(
        // Discover/home/search: PR campaigns are circle-only and never listed here.
        isNull(s.campaigns.prOwnerId), eq(s.campaigns.visibility, "public"),
        eq(s.campaigns.status, "published"),
        gte(s.campaigns.deadline, today),
        page.area ? eq(s.campaigns.area, page.area) : undefined,
        page.cursor ? sql`(${s.campaigns.deadline}, ${s.campaigns.id}) > (select deadline, id from campaigns where id = ${page.cursor})` : undefined,
      ))
      .orderBy(asc(s.campaigns.deadline), asc(s.campaigns.id)).limit(page.limit + 1);
    return paged(rows, page.limit);
  }).then(async (list) => {
    const filled = await filledCounts(db, list.items.map((c) => c.id));
    return { ...list, items: list.items.map((c) => ({ ...c, filled: filled.get(c.id) ?? 0 })) };
  });
}

/** Places taken per campaign. A total only, counted outside the row rules. */
async function filledCounts(db: Db, ids: string[]) {
  if (!ids.length) return new Map<string, number>();
  const rows = await db.select({ id: s.applications.campaignId, n: count() }).from(s.applications).where(and(inArray(s.applications.campaignId, ids), inArray(s.applications.status, FILLED))).groupBy(s.applications.campaignId);
  return new Map(rows.map((r) => [r.id, r.n]));
}

// An unmarked payment counts against an agency only after this many extra days, and nothing shows until there are enough results.
const GRACE_DAYS = 7;
const MIN_RESULTS = 3;
/** Built from what the agency itself marked, on campaigns that promised a number of days. */
async function paymentRecord(db: Db, agencyId: string, today: string) {
  const rows = await db.select({ days: s.campaigns.payWithinDays, approvedAt: s.applicationStatusHistory.createdAt, paidAt: s.payments.paidAt }).from(s.applications)
    .innerJoin(s.campaigns, eq(s.campaigns.id, s.applications.campaignId))
    .innerJoin(s.applicationStatusHistory, and(eq(s.applicationStatusHistory.applicationId, s.applications.id), eq(s.applicationStatusHistory.toStatus, "Approved")))
    .leftJoin(s.payments, eq(s.payments.applicationId, s.applications.id))
    .where(and(eq(s.campaigns.agencyId, agencyId), isNotNull(s.campaigns.payWithinDays), inArray(s.applications.status, ["Approved", "Paid"]), sql`${s.applications.quotePaise} > 0`));
  const record = { onTime: 0, late: 0, overdue: 0 };
  for (const { days, approvedAt, paidAt } of rows) {
    const due = dueOn(approvedAt, days!);
    if (paidAt) record[todayIn(paidAt) <= due ? "onTime" : "late"]++;
    else if (today > dueOn(approvedAt, days! + GRACE_DAYS)) record.overdue++;
  }
  return record.onTime + record.late + record.overdue >= MIN_RESULTS ? record : null;
}

/** A PR circle campaign is visible only to its PR owner, members of its target
 * circle(s), its applicants and platform admins. Everyone else gets NOT_FOUND. */
export async function canSeeCampaign(db: Db, userId: string | null, campaign: { prOwnerId: string | null; id: string }) {
  if (!campaign.prOwnerId) return true;
  if (!userId) return false;
  if (campaign.prOwnerId === userId) return true;
  const [admin] = await db.select({ userId: s.platformAdmins.userId }).from(s.platformAdmins).where(eq(s.platformAdmins.userId, userId));
  if (admin) return true;
  const [member] = await db.select({ circleId: s.campaignCircles.circleId }).from(s.campaignCircles)
    .innerJoin(s.circleMembers, and(eq(s.circleMembers.circleId, s.campaignCircles.circleId), eq(s.circleMembers.userId, userId)))
    .where(eq(s.campaignCircles.campaignId, campaign.id)).limit(1);
  if (member) return true;
  const [applied] = await db.select({ id: s.applications.id }).from(s.applications).where(and(eq(s.applications.campaignId, campaign.id), eq(s.applications.creatorId, userId))).limit(1);
  return !!applied;
}

export async function getCampaign(db: Db, userId: string | null, campaignId: string, today = todayIn()) {
  const [meta] = await db.select({ id: s.campaigns.id, prOwnerId: s.campaigns.prOwnerId }).from(s.campaigns).where(eq(s.campaigns.id, campaignId));
  if (!meta || !(await canSeeCampaign(db, userId, meta))) throw new StatusError("NOT_FOUND");
  const campaign = await asUser(db, userId, async (tx) => {
    const [row] = await tx.select({ ...campaignColumns, brandId: s.campaigns.brandId, assignedAgencyId: s.campaigns.assignedAgencyId, assignmentStatus: s.campaigns.assignmentStatus, agencyAbout: sql<string>`coalesce("agencies"."about", '')`, agencyWebsite: sql<string>`coalesce("agencies"."website", '')` }).from(s.campaigns).leftJoin(s.agencies, eq(s.agencies.id, s.campaigns.agencyId)).where(eq(s.campaigns.id, campaignId));
    if (!row) throw new StatusError("NOT_FOUND");
    return row;
  });
  const circleIds = meta.prOwnerId ? (await db.select({ id: s.campaignCircles.circleId }).from(s.campaignCircles).where(eq(s.campaignCircles.campaignId, campaignId))).map((r) => r.id) : [];
  // Totals only, counted outside the row rules, which would show a creator just their own applications.
  const [applicants] = await db.select({ n: count() }).from(s.applications).where(and(eq(s.applications.campaignId, campaignId), ne(s.applications.status, "Withdrawn")));
  const [paid] = campaign.agencyId ? await db.select({ n: count() }).from(s.applications).innerJoin(s.campaigns, eq(s.campaigns.id, s.applications.campaignId))
    .where(and(eq(s.campaigns.agencyId, campaign.agencyId), eq(s.applications.status, "Paid"))) : [{ n: 0 }];
  return { ...campaign, circleIds, filled: (await filledCounts(db, [campaignId])).get(campaignId) ?? 0, applicants: applicants!.n, agencyPaid: paid!.n, payments: campaign.agencyId ? await paymentRecord(db, campaign.agencyId, today) : null };
}

/** A first sign-in gets a row. The id is the one in the verified token. False for a deleted account. */
export async function ensureUser(db: Db, id: string, name: string) {
  await db.insert(s.users).values({ id, name }).onConflictDoNothing();
  // An access token stays valid for a while after its account is deleted.
  const [user] = await db.select({ deletedAt: s.users.deletedAt, suspendedAt: s.users.suspendedAt }).from(s.users).where(eq(s.users.id, id));
  if (user?.deletedAt) return false;
  return user?.suspendedAt ? "suspended" as const : true;
}

export function me(db: Db, userId: string) {
  return asUser(db, userId, async (tx) => {
    const [user] = await tx.select({ id: s.users.id, name: s.users.name }).from(s.users).where(eq(s.users.id, userId));
    if (!user) throw new StatusError("NOT_FOUND");
    const [profile] = await tx.select({ area: s.creatorProfiles.area, niche: s.creatorProfiles.niche, followers: s.creatorProfiles.followers, instagram: s.creatorProfiles.instagram, photoAt: s.creatorProfiles.photoAt, ...portfolioColumns }).from(s.creatorProfiles).where(eq(s.creatorProfiles.userId, userId));
    const agencies = await tx.select({ agencyId: s.agencies.id, kind: s.agencies.kind, name: s.agencies.name, role: s.agencyMembers.role, about: s.agencies.about, website: s.agencies.website, logoAt: s.agencies.logoAt, category: s.agencies.category, approvalStatus: s.agencies.approvalStatus, rejectionReason: s.agencies.rejectionReason, panLast4: s.agencies.panLast4, panSeen: sql<boolean>`"agencies"."pan_seen_at" is not null`, proofUploaded: sql<boolean>`"agencies"."proof_file_key" is not null`, plan: s.agencies.plan, verified: sql<boolean>`"agencies"."approval_status" = 'approved'` }).from(s.agencyMembers)
      .innerJoin(s.agencies, eq(s.agencies.id, s.agencyMembers.agencyId)).where(eq(s.agencyMembers.userId, userId));
    const [contact] = await tx.select({ phone: s.userContacts.phone }).from(s.userContacts).where(eq(s.userContacts.userId, userId));
    const [check] = await tx.select({ followersCheckedOn: followersChecked, verified: igVerified, waiting: sql<boolean>`coalesce("creator_profiles"."ig_requested" = "creator_profiles"."instagram", false)` }).from(s.creatorProfiles).where(eq(s.creatorProfiles.userId, userId));
    const instagramStatus = check?.verified ? "verified" as const : check?.waiting ? "waiting" as const : "none" as const;
    return { ...user, phone: contact?.phone ?? null, creatorProfile: profile ? { ...profile, instagramStatus, instagramWaiting: !!check?.waiting, followersCheckedOn: check?.followersCheckedOn ?? null, instagramCode: instagramCode(userId) } : null, agencies };
  });
}

/** One object per creator, so a new photo replaces the old one. */
export const photoKey = (userId: string) => `creators/${userId}.jpg`;

export async function requireProfile(db: Db, userId: string) {
  const [profile] = await db.select({ userId: s.creatorProfiles.userId }).from(s.creatorProfiles).where(eq(s.creatorProfiles.userId, userId));
  if (!profile) throw new StatusError("PROFILE_REQUIRED");
}

export async function setPhoto(db: Db, userId: string, on: boolean) {
  await requireProfile(db, userId);
  await db.update(s.creatorProfiles).set({ photoAt: on ? new Date() : null }).where(eq(s.creatorProfiles.userId, userId));
  await db.insert(s.auditLogs).values({ actorId: userId, action: on ? "photo.saved" : "photo.removed", entityId: userId });
  return { ok: true };
}

/** Asks an admin to check that the saved Instagram username belongs to this creator. */
export function requestInstagramCheck(db: Db, userId: string) {
  return db.transaction(async (tx) => {
    const [profile] = await tx.select({ instagram: s.creatorProfiles.instagram }).from(s.creatorProfiles).where(eq(s.creatorProfiles.userId, userId));
    if (!profile?.instagram) throw new StatusError("PROFILE_REQUIRED");
    await tx.update(s.creatorProfiles).set({ igRequested: profile.instagram }).where(eq(s.creatorProfiles.userId, userId));
    await audit(tx, userId, "instagram.check_requested", userId);
    return { ok: true };
  });
}

/** The username the admin looked at must still be the saved one, so a change made meanwhile is not approved unseen. */
export async function decideInstagram(db: Db, adminId: string, creatorId: string, handle: string, approve: boolean, followers?: number) {
  await requireAdmin(db, adminId);
  return db.transaction(async (tx) => {
    const [done] = await tx.update(s.creatorProfiles).set({ igRequested: null, ...(approve ? { igVerified: handle } : {}), ...(approve && followers !== undefined ? { igFollowers: followers, igCheckedAt: new Date() } : {}) })
      .where(and(eq(s.creatorProfiles.userId, creatorId), eq(s.creatorProfiles.instagram, handle), eq(s.creatorProfiles.igRequested, handle), followers === undefined ? undefined : eq(s.creatorProfiles.followers, followers))).returning({ id: s.creatorProfiles.userId });
    if (!done) throw new StatusError("NOT_FOUND");
    await audit(tx, adminId, approve ? "instagram.verified" : "instagram.declined", creatorId);
    return { ok: true };
  });
}

/** How many places are taken. Accounts that were deleted and agencies that were closed free theirs. */
async function taken(db: Db, kind: "creator" | "agency") {
  const [row] = kind === "creator"
    ? await db.select({ total: count() }).from(s.creatorProfiles).innerJoin(s.users, eq(s.users.id, s.creatorProfiles.userId)).where(isNull(s.users.deletedAt))
    : await db.select({ total: count() }).from(s.agencies).where(sql`exists (select 1 from agency_members m where m.agency_id = "agencies"."id")`);
  return row!.total;
}
/** Call inside the transaction that adds the creator or agency. Locking the limit row stops two people taking the last place. */
async function requirePlace(db: Db, kind: "creator" | "agency") {
  const [limit] = await db.select().from(s.launchLimits).where(eq(s.launchLimits.kind, kind)).for("update");
  if (limit && (await taken(db, kind)) >= limit.max) throw new StatusError("PLACES_FULL");
}

/** Creates or replaces the signed-in user's own creator profile. */
export function saveProfile(db: Db, userId: string, { name, phone, ...profile }: { name: string; phone: string; area: string; niche: string; followers: number; instagram?: string; bio?: string; languages?: string; portfolio?: string[]; reelPaise?: number | null; storyPaise?: number | null; postPaise?: number | null; avgViews?: number | null; engagementRate?: number | null }) {
  const { portfolio: links, ...rest } = profile;
  // Links cannot contain spaces or line breaks, so one per line is safe to split.
  const fields = { ...rest, portfolio: links?.join("\n") };
  return db.transaction(async (tx) => {
    // One account, one role. The lock stops two requests creating both at once.
    await tx.select({ id: s.users.id }).from(s.users).where(eq(s.users.id, userId)).for("update");
    const [current] = await tx.select({ niche: s.creatorProfiles.niche, syncedAt: s.creatorProfiles.igSyncedAt }).from(s.creatorProfiles).where(eq(s.creatorProfiles.userId, userId));
    if (!current) {
      const [member] = await tx.select().from(s.agencyMembers).where(eq(s.agencyMembers.userId, userId));
      if (member) throw new StatusError("ROLE_TAKEN");
      if (await isPr(tx, userId)) throw new StatusError("PR_ACCOUNT");
      await requirePlace(tx, "creator");
    }
    if (profile.niche !== current?.niche && !(await listOptions(tx)).categories.includes(profile.niche)) throw new StatusError("UNKNOWN_CATEGORY");
    await tx.update(s.users).set({ name }).where(eq(s.users.id, userId));
    await tx.insert(s.userContacts).values({ userId, phone }).onConflictDoUpdate({ target: s.userContacts.userId, set: { phone } });
    await tx.insert(s.creatorProfiles).values({ userId, ...fields }).onConflictDoUpdate({ target: s.creatorProfiles.userId, set: current?.syncedAt ? { ...fields, followers: undefined, instagram: undefined, avgViews: undefined, engagementRate: undefined } : fields });
    await audit(tx, userId, "profile.saved", userId);
    return { ok: true };
  });
}

/** The name is not editable here, because verification was given to it. Changing the PAN clears the admin tick. */
export function saveAgencyProfile(db: Db, actorId: string, agencyId: string, fields: { about: string; website: string; category?: string; panLast4?: string | null; proofFileKey?: string | null }) {
  return db.transaction(async (tx) => {
    await requireRole(tx, actorId, agencyId, MANAGERS);
    const [current] = await tx.select({ panLast4: s.agencies.panLast4 }).from(s.agencies).where(eq(s.agencies.id, agencyId));
    const { proofFileKey, ...rest } = fields;
    // A manager may only point at this organisation's own proof slot, never another file.
    if (proofFileKey && !["pdf", "jpg", "png"].some((ext) => proofFileKey === proofKey(agencyId, ext))) throw new StatusError("FORBIDDEN");
    await tx.update(s.agencies).set({
      ...rest,
      ...(fields.panLast4 !== undefined && fields.panLast4 !== current?.panLast4 ? { panSeenAt: null, panSeenBy: null } : {}),
      ...(proofFileKey !== undefined ? { proofFileKey, proofUploadedAt: proofFileKey ? new Date() : null } : {}),
    }).where(eq(s.agencies.id, agencyId));
    await audit(tx, actorId, "agency.profile_saved", agencyId);
    return { ok: true };
  });
}

// Business proof: one private object per organisation. The key is never sent to creators or the public;
// only an admin gets a short-lived signed view link from the API.
export const proofKey = (agencyId: string, ext: string) => `proof/${agencyId}.${ext}`;
const PROOF_EXT: Record<string, string> = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png" };
/** Checks that this person may upload proof, and returns where it is stored. */
export async function proofSlot(db: Db, actorId: string, agencyId: string, contentType: string) {
  const ext = PROOF_EXT[contentType];
  if (!ext) throw new StatusError("FORBIDDEN");
  await requireRole(db, actorId, agencyId, MANAGERS);
  return proofKey(agencyId, ext);
}
export function confirmProof(db: Db, actorId: string, agencyId: string, contentType: string) {
  return db.transaction(async (tx) => {
    const key = await proofSlot(tx, actorId, agencyId, contentType);
    const [current] = await tx.select({ proofFileKey: s.agencies.proofFileKey }).from(s.agencies).where(eq(s.agencies.id, agencyId));
    await tx.update(s.agencies).set({ proofFileKey: key, proofUploadedAt: new Date() }).where(eq(s.agencies.id, agencyId));
    await audit(tx, actorId, "agency.proof_uploaded", agencyId);
    return { ok: true, removedKey: current?.proofFileKey && current.proofFileKey !== key ? current.proofFileKey : null };
  });
}
export function removeProof(db: Db, actorId: string, agencyId: string) {
  return db.transaction(async (tx) => {
    await requireRole(tx, actorId, agencyId, MANAGERS);
    const [current] = await tx.select({ proofFileKey: s.agencies.proofFileKey }).from(s.agencies).where(eq(s.agencies.id, agencyId));
    await tx.update(s.agencies).set({ proofFileKey: null, proofUploadedAt: null }).where(eq(s.agencies.id, agencyId));
    await audit(tx, actorId, "agency.proof_removed", agencyId);
    return { ok: true, removedKey: current?.proofFileKey ?? null };
  });
}
/** Admin only. Returns the private key so the API can sign a short-lived view link. */
export async function adminProofKey(db: Db, adminId: string, agencyId: string) {
  await requireAdmin(db, adminId);
  const [agency] = await db.select({ proofFileKey: s.agencies.proofFileKey }).from(s.agencies).where(eq(s.agencies.id, agencyId));
  if (!agency?.proofFileKey) throw new StatusError("NOT_FOUND");
  return agency.proofFileKey;
}

/** Members cannot report their own agency, and an empty profile has nothing to report. */
export async function reportAgency(db: Db, userId: string, agencyId: string, reason: string) {
  const [agency] = await db.select({ about: s.agencies.about, website: s.agencies.website, logoAt: s.agencies.logoAt }).from(s.agencies).where(eq(s.agencies.id, agencyId));
  if (!agency || !(agency.about || agency.website || agency.logoAt)) throw new StatusError("NOT_FOUND");
  const [member] = await db.select({ role: s.agencyMembers.role }).from(s.agencyMembers).where(and(eq(s.agencyMembers.agencyId, agencyId), eq(s.agencyMembers.userId, userId)));
  if (member) throw new StatusError("FORBIDDEN");
  await db.insert(s.reports).values({ reporterId: userId, agencyId, reason }).onConflictDoNothing();
}

/** Only the agency a creator applied to sees the photo, so only its members can report it. */
export async function reportPhoto(db: Db, userId: string, applicationId: string, reason: string) {
  const [found] = await db.select({ creatorId: s.applications.creatorId, photoAt: s.creatorProfiles.photoAt }).from(s.applications)
    .innerJoin(s.campaigns, eq(s.campaigns.id, s.applications.campaignId))
    .innerJoin(s.agencyMembers, and(eq(s.agencyMembers.agencyId, s.campaigns.agencyId), eq(s.agencyMembers.userId, userId)))
    .innerJoin(s.creatorProfiles, eq(s.creatorProfiles.userId, s.applications.creatorId))
    .where(eq(s.applications.id, applicationId));
  if (!found?.photoAt) throw new StatusError("NOT_FOUND");
  await db.insert(s.reports).values({ reporterId: userId, photoOf: found.creatorId, reason }).onConflictDoNothing();
}

// One object each, so a new image replaces the old one.
export const coverKey = (campaignId: string) => `campaigns/${campaignId}.jpg`;
export const logoKey = (agencyId: string) => `agencies/${agencyId}.jpg`;
export type ImageKind = "cover" | "logo";

/** Checks that this person may change the image, and returns where it is stored. A closed campaign takes no new cover. */
export async function imageSlot(db: Db, actorId: string, kind: ImageKind, id: string, adding: boolean) {
  if (kind === "logo") {
    await requireRole(db, actorId, id, MANAGERS);
    return logoKey(id);
  }
  const [campaign] = await db.select({ agencyId: s.campaigns.agencyId, prOwnerId: s.campaigns.prOwnerId, status: s.campaigns.status }).from(s.campaigns).where(eq(s.campaigns.id, id));
  if (!campaign) throw new StatusError("NOT_FOUND");
  if (campaign.prOwnerId) { if (campaign.prOwnerId !== actorId) throw new StatusError("NOT_FOUND"); }
  else await requireRole(db, actorId, campaign.agencyId!, EDITORS);
  if (adding && campaign.status === "closed") throw new StatusError("CAMPAIGN_CLOSED");
  return coverKey(id);
}

export async function setImage(db: Db, actorId: string, kind: ImageKind, id: string, on: boolean) {
  await imageSlot(db, actorId, kind, id, on);
  const at = on ? new Date() : null;
  if (kind === "logo") await db.update(s.agencies).set({ logoAt: at }).where(eq(s.agencies.id, id));
  else await db.update(s.campaigns).set({ coverAt: at }).where(eq(s.campaigns.id, id));
  await audit(db, actorId, `${kind}.${on ? "saved" : "removed"}`, id);
  return { ok: true };
}

/** Members cannot report their own campaign. A draft is not visible to anyone else. */
export async function reportCover(db: Db, userId: string, campaignId: string, reason: string) {
  const [campaign] = await db.select({ id: s.campaigns.id, agencyId: s.campaigns.agencyId, prOwnerId: s.campaigns.prOwnerId, status: s.campaigns.status, coverAt: s.campaigns.coverAt }).from(s.campaigns).where(eq(s.campaigns.id, campaignId));
  if (!campaign?.coverAt || campaign.status === "draft" || !(await canSeeCampaign(db, userId, campaign))) throw new StatusError("NOT_FOUND");
  if (campaign.prOwnerId === userId) throw new StatusError("FORBIDDEN");
  const [member] = campaign.agencyId ? await db.select({ role: s.agencyMembers.role }).from(s.agencyMembers).where(and(eq(s.agencyMembers.agencyId, campaign.agencyId), eq(s.agencyMembers.userId, userId))) : [];
  if (member) throw new StatusError("FORBIDDEN");
  await db.insert(s.reports).values({ reporterId: userId, coverOf: campaignId, reason }).onConflictDoNothing();
}

/** Anyone can set up an agency, so only members of a verified one may open creator profiles. */
async function requireVerifiedMember(db: Db, userId: string) {
  const [found] = await db.select({ id: s.agencies.id }).from(s.agencyMembers)
    .innerJoin(s.agencies, eq(s.agencies.id, s.agencyMembers.agencyId))
    .where(and(eq(s.agencyMembers.userId, userId), eq(s.agencies.approvalStatus, "approved"))).limit(1);
  if (!found) throw new StatusError("NOT_FOUND");
}

/** For verified agencies, and for creators looking at their own. No phone, and only the lowest rate (decision D2). */
export async function publicProfile(db: Db, viewerId: string, creatorId: string) {
  const own = viewerId === creatorId;
  if (!own) await requireVerifiedMember(db, viewerId);
  const match = sql`r.creator_id = ${creatorId} and r.by_agency = true`;
  const [row] = await db.select({
    name: s.users.name, area: s.creatorProfiles.area, niche: s.creatorProfiles.niche, followers: s.creatorProfiles.followers, instagram: s.creatorProfiles.instagram, instagramVerified: igVerified, followersCheckedOn: followersChecked, ...portfolioColumns,
    photoAt: s.creatorProfiles.photoAt, rating: average(match), reviews: total(match),
  }).from(s.users).innerJoin(s.creatorProfiles, eq(s.creatorProfiles.userId, s.users.id))
    .where(and(eq(s.users.id, creatorId), isNull(s.users.deletedAt), isNull(s.users.suspendedAt)));
  if (!row) throw new StatusError("NOT_FOUND");
  const { reelPaise, storyPaise, postPaise, photoAt, rating, reviews, ...profile } = row;
  const rates = [reelPaise, storyPaise, postPaise].filter((n): n is number => n !== null);
  // A creator sees ratings on their work only after writing their own review, so the preview leaves them out.
  const work = await passport(db, creatorId, own ? "creator" : "agency");
  return { ...profile, passport: work, fromPaise: rates.length ? Math.min(...rates) : null, photoKey: photoAt ? photoKey(creatorId) : null, ...(own ? {} : { rating, reviews }) };
}

export async function reportProfilePhoto(db: Db, userId: string, creatorId: string, reason: string) {
  await requireVerifiedMember(db, userId);
  const [profile] = await db.select({ photoAt: s.creatorProfiles.photoAt }).from(s.creatorProfiles).where(eq(s.creatorProfiles.userId, creatorId));
  if (!profile?.photoAt) throw new StatusError("NOT_FOUND");
  await db.insert(s.reports).values({ reporterId: userId, photoOf: creatorId, reason }).onConflictDoNothing();
}

/** Non-members get the same answer as a missing record. */
async function requireRole(tx: Db, actorId: string, agencyId: string, roles: AgencyRole[]) {
  const [member] = await tx.select({ role: s.agencyMembers.role }).from(s.agencyMembers).where(and(eq(s.agencyMembers.agencyId, agencyId), eq(s.agencyMembers.userId, actorId)));
  if (!member) throw new StatusError("NOT_FOUND");
  if (!roles.includes(member.role)) throw new StatusError("FORBIDDEN");
}
async function lockOwnCampaign(tx: Db, actorId: string, campaignId: string, roles: AgencyRole[]) {
  const [campaign] = await tx.select().from(s.campaigns).where(eq(s.campaigns.id, campaignId)).for("update");
  // Agency routes never manage a PR-run campaign; pr-role.ts does.
  if (!campaign || !campaign.agencyId) throw new StatusError("NOT_FOUND");
  await requireRole(tx, actorId, campaign.agencyId, roles);
  return campaign;
}
const audit = (tx: Db, actorId: string, action: string, entityId: string) => tx.insert(s.auditLogs).values({ actorId, action, entityId });

/** Barter has no cash and no payment date. Cash-only campaigns carry no barter text. */
function withPay<T extends Pick<Fields, "payType" | "barter" | "minPaise" | "maxPaise" | "payWithinDays">>(c: T) {
  const type = c.payType ?? "paid";
  const cashOk = type === "barter" ? c.minPaise === 0 && c.maxPaise === 0 : c.minPaise > 0 && c.maxPaise >= c.minPaise;
  if (!cashOk) throw new StatusError("INVALID_PAY_RANGE");
  if (type !== "paid" && !c.barter?.trim()) throw new StatusError("BARTER_DETAILS");
  return { barter: type === "paid" ? "" : c.barter!.trim(), ...(type === "barter" ? { payWithinDays: null } : {}) };
}

/** Everyone may read these lists. The table has row rules with no policy, so only the API reaches it. */
export async function listOptions(db: Db) {
  const rows = await db.select({ kind: s.listOptions.kind, name: s.listOptions.name }).from(s.listOptions).orderBy(asc(s.listOptions.position));
  const names = (kind: "category" | "city") => rows.filter((r) => r.kind === kind).map((r) => r.name);
  return { categories: names("category"), cities: names("city") };
}

/** "Other" is always a category and is not stored. Removing a name only stops new choices of it. */
export async function addOption(db: Db, adminId: string, kind: "category" | "city", name: string) {
  await requireAdmin(db, adminId);
  return db.transaction(async (tx) => {
    const added = await tx.insert(s.listOptions).values({ kind, name }).onConflictDoNothing().returning();
    if (added.length) await audit(tx, adminId, `${kind}.added`, adminId);
    return { ok: true };
  });
}

export async function removeOption(db: Db, adminId: string, kind: "category" | "city", name: string) {
  await requireAdmin(db, adminId);
  return db.transaction(async (tx) => {
    const removed = await tx.delete(s.listOptions).where(and(eq(s.listOptions.kind, kind), eq(s.listOptions.name, name))).returning();
    if (!removed.length) throw new StatusError("NOT_FOUND");
    await audit(tx, adminId, `${kind}.removed`, adminId);
    return { ok: true };
  });
}

/** Only a new choice is checked, so work saved before a name was removed can still be edited. */
async function checkOptions(tx: Db, next: { category?: string; city?: string }, current: { category?: string; city?: string } = {}) {
  const { categories, cities } = await listOptions(tx);
  if (next.category && next.category !== "Other" && next.category !== current.category && !categories.includes(next.category)) throw new StatusError("UNKNOWN_CATEGORY");
  if (next.city && next.city !== current.city && !cities.includes(next.city)) throw new StatusError("UNKNOWN_CITY");
}

/** The brand budget is for the assigned agency and admins only, so plain campaign answers never carry it. */
const withoutBudget = <T extends { brandBudgetPaise?: number | null }>(campaign: T) => {
  const rest = { ...campaign };
  delete rest.brandBudgetPaise;
  return rest;
};

export function createCampaign(db: Db, actorId: string, agencyId: string, fields: Fields, today = todayIn()) {
  return db.transaction(async (tx) => {
    await requireRole(tx, actorId, agencyId, EDITORS);
    if (fields.prOn) await requireRole(tx, actorId, agencyId, MANAGERS);
    if (fields.deadline < today) throw new StatusError("DEADLINE_PASSED");
    await checkOptions(tx, fields);
    const { circleIds, ...columns } = fields;
    const [org] = await tx.select({ kind: s.agencies.kind }).from(s.agencies).where(eq(s.agencies.id, agencyId));
    const [campaign] = await tx.insert(s.campaigns).values({ ...columns, ...withPay(columns), agencyId, brandId: org?.kind === "brand" ? agencyId : null }).returning();
    if (circleIds) await setTargets(tx, campaign!.id, circleIds);
    await audit(tx, actorId, "campaign.created", campaign!.id);
    return withoutBudget(campaign!);
  });
}

export function updateDraft(db: Db, actorId: string, campaignId: string, fields: Partial<Fields>, today = todayIn()) {
  return db.transaction(async (tx) => {
    const current = await lockOwnCampaign(tx, actorId, campaignId, EDITORS);
    if (current.status !== "draft") throw new StatusError("INVALID_TRANSITION");
    if (fields.prOn !== undefined && fields.prOn !== current.prOn) {
      await requireRole(tx, actorId, current.agencyId!, MANAGERS);
      if (!fields.prOn) await tx.update(s.prAssignments).set({ removedAt: new Date() }).where(and(eq(s.prAssignments.campaignId, campaignId), isNull(s.prAssignments.removedAt)));
    }
    const next = { ...current, ...fields };
    await checkOptions(tx, fields, current);
    const pay = withPay(next);
    if (fields.deadline && fields.deadline < today) throw new StatusError("DEADLINE_PASSED");
    const { circleIds, ...columns } = fields;
    const [campaign] = await tx.update(s.campaigns).set({ ...columns, ...pay }).where(eq(s.campaigns.id, campaignId)).returning();
    if (circleIds) await setTargets(tx, campaignId, circleIds);
    await audit(tx, actorId, "campaign.updated", campaignId);
    return withoutBudget(campaign!);
  });
}

export function publishCampaign(db: Db, actorId: string, campaignId: string, today = todayIn()) {
  return db.transaction(async (tx) => {
    const current = await lockOwnCampaign(tx, actorId, campaignId, MANAGERS);
    if (current.status !== "draft") throw new StatusError("INVALID_TRANSITION");
    const [agency] = await tx.select({ approvalStatus: s.agencies.approvalStatus }).from(s.agencies).where(eq(s.agencies.id, current.agencyId!));
    if (agency?.approvalStatus !== "approved") throw new StatusError("AGENCY_NOT_VERIFIED");
    if (current.deadline < today) throw new StatusError("DEADLINE_PASSED");
    if (current.description.trim().length < 30 || !current.deliverables.trim()) throw new StatusError("INCOMPLETE_CAMPAIGN");
    withPay(current);
    const [campaign] = await tx.update(s.campaigns).set({ status: "published" }).where(eq(s.campaigns.id, campaignId)).returning();
    await audit(tx, actorId, "campaign.published", campaignId);
    return withoutBudget(campaign!);
  });
}

/** A paused campaign is hidden and takes no applications. Existing applications can still be worked on. */
export function pauseCampaign(db: Db, actorId: string, campaignId: string) {
  return db.transaction(async (tx) => {
    const current = await lockOwnCampaign(tx, actorId, campaignId, MANAGERS);
    if (current.status !== "published") throw new StatusError("INVALID_TRANSITION");
    const [campaign] = await tx.update(s.campaigns).set({ status: "paused" }).where(eq(s.campaigns.id, campaignId)).returning();
    await audit(tx, actorId, "campaign.paused", campaignId);
    return withoutBudget(campaign!);
  });
}

export function resumeCampaign(db: Db, actorId: string, campaignId: string, today = todayIn()) {
  return db.transaction(async (tx) => {
    const current = await lockOwnCampaign(tx, actorId, campaignId, MANAGERS);
    if (current.status !== "paused") throw new StatusError("INVALID_TRANSITION");
    if (current.deadline < today) throw new StatusError("DEADLINE_PASSED");
    const [campaign] = await tx.update(s.campaigns).set({ status: "published" }).where(eq(s.campaigns.id, campaignId)).returning();
    await audit(tx, actorId, "campaign.resumed", campaignId);
    return withoutBudget(campaign!);
  });
}

/** Closing also moves waiting applications to Closed, keeping their history. */
export function closeCampaign(db: Db, actorId: string, campaignId: string) {
  return db.transaction(async (tx) => {
    const current = await lockOwnCampaign(tx, actorId, campaignId, MANAGERS);
    if (current.status !== "published" && current.status !== "paused") throw new StatusError("INVALID_TRANSITION");
    const [campaign] = await tx.update(s.campaigns).set({ status: "closed" }).where(eq(s.campaigns.id, campaignId)).returning();
    const waiting = await tx.select().from(s.applications).where(and(eq(s.applications.campaignId, campaignId), inArray(s.applications.status, ["Applied", "Shortlisted"]))).for("update");
    for (const app of waiting) await record(tx, app, "Closed", actorId);
    await audit(tx, actorId, "campaign.closed", campaignId);
    return withoutBudget(campaign!);
  });
}

/**
 * An admin takes a campaign down. It is closed for good, waiting applications are closed and everyone involved is told.
 * Work already agreed stays, so a creator who has done it can still be approved and paid, or can cancel.
 */
export async function removeCampaign(db: Db, adminId: string, campaignId: string) {
  await requireAdmin(db, adminId);
  return db.transaction(async (tx) => {
    const [current] = await tx.select().from(s.campaigns).where(eq(s.campaigns.id, campaignId)).for("update");
    if (!current) throw new StatusError("NOT_FOUND");
    if (current.status === "draft" || current.removedAt) throw new StatusError("INVALID_TRANSITION");
    await tx.update(s.campaigns).set({ status: "closed", removedAt: new Date() }).where(eq(s.campaigns.id, campaignId));
    const rows = await tx.select().from(s.applications).where(and(eq(s.applications.campaignId, campaignId), inArray(s.applications.status, ["Applied", "Shortlisted", "Selected", "Content Submitted", "Approved"]))).for("update");
    for (const app of rows) {
      if (app.status === "Applied" || app.status === "Shortlisted") await record(tx, app, "Closed", adminId);
      else await tx.insert(s.notifications).values({ userId: app.creatorId, kind: "campaign.removed", entityId: app.id });
    }
    await notifyAgency(tx, campaignId, campaignId, "campaign.removed");
    await audit(tx, adminId, "campaign.removed", campaignId);
    return { ok: true };
  });
}

/** An admin features a published campaign, or stops featuring it. */
export async function featureCampaign(db: Db, adminId: string, campaignId: string, featured: boolean) {
  await requireAdmin(db, adminId);
  return db.transaction(async (tx) => {
    const [current] = await tx.select().from(s.campaigns).where(eq(s.campaigns.id, campaignId)).for("update");
    if (!current) throw new StatusError("NOT_FOUND");
    if (featured && current.status !== "published") throw new StatusError("INVALID_TRANSITION");
    await tx.update(s.campaigns).set({ featuredAt: featured ? new Date() : null }).where(eq(s.campaigns.id, campaignId));
    await audit(tx, adminId, featured ? "campaign.featured" : "campaign.unfeatured", campaignId);
    return { ok: true };
  });
}

export function apply(db: Db, actorId: string, campaignId: string, quotePaise: number, today = todayIn(), extra: { availableOn?: string; message?: string; deliveryDays?: number; acceptedTerms?: boolean } = {}) {
  const { acceptedTerms, ...fields } = extra;
  return db.transaction(async (tx) => {
    const [profile] = await tx.select().from(s.creatorProfiles).where(eq(s.creatorProfiles.userId, actorId));
    if (!profile) throw new StatusError("PROFILE_REQUIRED");
    if (extra.availableOn && extra.availableOn < today) throw new StatusError("DATE_IN_PAST");
    // The lock makes applying, closing and selecting run one after the other.
    const [campaign] = await tx.select().from(s.campaigns).where(eq(s.campaigns.id, campaignId)).for("update");
    if (!campaign || campaign.status === "draft") throw new StatusError("NOT_FOUND");
    const [member] = campaign.agencyId ? await tx.select().from(s.agencyMembers).where(and(eq(s.agencyMembers.agencyId, campaign.agencyId), eq(s.agencyMembers.userId, actorId))) : [];
    if (member) throw new StatusError("FORBIDDEN");
    // PR campaigns live in a circle: only its members (and the PR, applying to
    // their own campaign) may apply. Non-members get the missing-record answer.
    if (campaign.prOwnerId && campaign.prOwnerId !== actorId && !(await canSeeCampaign(tx, actorId, campaign))) throw new StatusError("NOT_FOUND");
    if (campaign.status !== "published" || campaign.deadline < today) throw new StatusError("CAMPAIGN_CLOSED");
    const [filled] = await tx.select({ n: count() }).from(s.applications).where(and(eq(s.applications.campaignId, campaignId), inArray(s.applications.status, FILLED)));
    const earlier = await tx.select({ status: s.applications.status }).from(s.applications).where(and(eq(s.applications.campaignId, campaignId), eq(s.applications.creatorId, actorId)));
    if (earlier.some((a) => a.status === "Rejected")) throw new StatusError("REAPPLY_NOT_ALLOWED");
    if (earlier.some((a) => !["Withdrawn", "Closed", "Cancelled"].includes(a.status))) throw new StatusError("APPLICATION_ALREADY_EXISTS");
    if (profile.followers < campaign.minFollowers || (campaign.maxFollowers !== null && profile.followers > campaign.maxFollowers)) throw new StatusError("NOT_ELIGIBLE");
    if (filled!.n >= campaign.spots) throw new StatusError("NO_SPOTS");
    // Terms cannot change after publishing, so what was accepted is what the campaign still says.
    if ((campaign.usageRights || campaign.payWithinDays !== null) && !acceptedTerms) throw new StatusError("TERMS_REQUIRED");
    // A barter application carries no quote, which is how later steps know there is nothing to pay.
    const barterOnly = campaign.payType === "barter";
    if (!barterOnly && quotePaise <= 0) throw new StatusError("QUOTE_REQUIRED");
    // Insert as the restricted role so the database rule checks the row too.
    await becomeUser(tx, actorId);
    const [created] = await tx.insert(s.applications).values({ campaignId, creatorId: actorId, quotePaise: barterOnly ? 0 : quotePaise, ...fields, termsAcceptedAt: acceptedTerms ? new Date() : null }).returning();
    await tx.execute(sql`reset role`);
    await audit(tx, actorId, "application.Applied", created!.id);
    await notifyAgency(tx, campaignId, created!.id, "application.Applied", actorId);
    return created!;
  });
}

export async function myApplications(db: Db, userId: string, page: Page) {
  const found = await asUser(db, userId, async (tx) => {
    const rows = await tx.select({
      id: s.applications.id, status: s.applications.status, quotePaise: s.applications.quotePaise, createdAt: s.applications.createdAt,
      campaignId: s.campaigns.id, campaignTitle: s.campaigns.title, agencyName: sql<string>`coalesce("agencies"."name", (select u.name from users u where u.id = "campaigns"."pr_owner_id"))`, ...reviewOf(false),
    }).from(s.applications)
      .innerJoin(s.campaigns, eq(s.campaigns.id, s.applications.campaignId))
      .leftJoin(s.agencies, eq(s.agencies.id, s.campaigns.agencyId))
      .where(and(
        eq(s.applications.creatorId, userId),
        page.cursor ? sql`(${s.applications.createdAt}, ${s.applications.id}) < (select "createdAt", id from applications where id = ${page.cursor})` : undefined,
      ))
      .orderBy(desc(s.applications.createdAt), desc(s.applications.id)).limit(page.limit + 1);
    return paged(rows, page.limit);
  });
  return { ...found, items: await withDetails(db, await withReviews(db, false, found.items)) };
}

/** Dates and pay terms for the creator's own cards. Call with rows that the user was allowed to read. */
async function withDetails<T extends { id: string }>(db: Db, rows: T[]) {
  const extra = rows.length ? await db.select({
    id: s.applications.id, area: s.campaigns.area, deadline: s.campaigns.deadline, postBy: s.campaigns.postBy, submitBy: s.campaigns.submitBy,
    payWithinDays: s.campaigns.payWithinDays, barter: s.campaigns.barter, paidAt: s.payments.paidAt, status: s.applications.status, agencyPhone: s.agencyContacts.phone,
    termsAcceptedAt: s.applications.termsAcceptedAt, postedAt: s.applications.postedAt, verifiedAt: s.applications.verifiedAt,
    exitReason: sql<string | null>`(select h.reason from application_status_history h where h.application_id = "applications".id order by h."createdAt" desc limit 1)`,
  }).from(s.applications)
    .innerJoin(s.campaigns, eq(s.campaigns.id, s.applications.campaignId))
    .leftJoin(s.payments, eq(s.payments.applicationId, s.applications.id))
    .leftJoin(s.agencyContacts, eq(s.agencyContacts.agencyId, s.campaigns.agencyId))
    .where(inArray(s.applications.id, rows.map((r) => r.id))) : [];
  // Decision D8: the creator sees the runner's contact only from Selected onwards.
  return rows.map((row) => { const e = extra.find((x) => x.id === row.id); if (!e) return row; const { agencyPhone, status, ...rest } = e; return { ...row, ...rest, ...(agencyPhone && FILLED.includes(status) ? { agencyPhone } : {}) }; });
}

export async function listApplicants(db: Db, actorId: string, agencyId: string, campaignId: string, page: Page) {
  // Decision D2/D8: the brand owner watches progress on an agency-run campaign, never creator phones.
  const [owner] = await db.select({ agencyId: s.campaigns.agencyId, brandId: s.campaigns.brandId }).from(s.campaigns).where(eq(s.campaigns.id, campaignId));
  const brandWatching = !!owner && owner.brandId === agencyId && owner.agencyId !== agencyId;
  const runQuery = async (tx: Db) => {
    await requireRole(tx, actorId, agencyId, [...EDITORS, "viewer"]);
    const [campaign] = await tx.select({ id: s.campaigns.id }).from(s.campaigns).where(and(eq(s.campaigns.id, campaignId), brandWatching ? eq(s.campaigns.brandId, agencyId) : eq(s.campaigns.agencyId, agencyId)));
    if (!campaign) throw new StatusError("NOT_FOUND");
    const rows = await tx.select({
      id: s.applications.id, status: s.applications.status, quotePaise: s.applications.quotePaise, createdAt: s.applications.createdAt,
      availableOn: s.applications.availableOn, deliveryDays: s.applications.deliveryDays, message: s.applications.message,
      termsAcceptedAt: s.applications.termsAcceptedAt, postedAt: s.applications.postedAt, verifiedAt: s.applications.verifiedAt,
      name: s.users.name, area: s.creatorProfiles.area, niche: s.creatorProfiles.niche, followers: s.creatorProfiles.followers, instagram: s.creatorProfiles.instagram, instagramVerified: igVerified, followersCheckedOn: followersChecked, ...portfolioColumns,
      phone: s.userContacts.phone,
      creatorId: s.applications.creatorId, photoAt: s.creatorProfiles.photoAt,
      creatorRating: average(creatorReviews), creatorReviews: total(creatorReviews), ...reviewOf(true),
    }).from(s.applications)
      .innerJoin(s.users, eq(s.users.id, s.applications.creatorId))
      .innerJoin(s.creatorProfiles, eq(s.creatorProfiles.userId, s.applications.creatorId))
      // The row rule returns no contact row unless this person may see it.
      .leftJoin(s.userContacts, eq(s.userContacts.userId, s.applications.creatorId))
      .where(and(
        eq(s.applications.campaignId, campaignId),
        page.cursor ? sql`(${s.applications.createdAt}, ${s.applications.id}) > (select "createdAt", id from applications where id = ${page.cursor})` : undefined,
      ))
      .orderBy(asc(s.applications.createdAt), asc(s.applications.id)).limit(page.limit + 1);
    return paged(rows.map(({ phone, reelPaise, storyPaise, postPaise, creatorId, photoAt, ...row }) => {
      const rates = [reelPaise, storyPaise, postPaise].filter((n): n is number => n !== null);
      // Decision D2: the starting price shows at once, the full rate card from shortlisting.
      const full = row.status === "Shortlisted" || FILLED.includes(row.status);
      return { ...row, creatorId, photoKey: photoAt ? photoKey(creatorId) : null, fromPaise: rates.length ? Math.min(...rates) : null, ...(full ? { reelPaise, storyPaise, postPaise } : {}), ...(phone && !brandWatching && FILLED.includes(row.status) ? { phone } : {}) };
    }), page.limit);
  };
  const found = brandWatching ? await runQuery(db) : await asUser(db, actorId, runQuery);
  // Payments and history have no row rules for applicants, so read them on the service connection.
  const facts = found.items.length ? await db.select({ id: s.applications.id, paidAt: s.payments.paidAt,
    exitReason: sql<string | null>`(select h.reason from application_status_history h where h.application_id = "applications".id order by h."createdAt" desc limit 1)` })
    .from(s.applications).leftJoin(s.payments, eq(s.payments.applicationId, s.applications.id))
    .where(inArray(s.applications.id, found.items.map((r) => r.id))) : [];
  const items = found.items.map((row) => ({ ...row, ...facts.find((f) => f.id === row.id) }));
  return { ...found, items: await withReviews(db, true, items) };
}

// Counts for the agency dashboard. Column names are written out so each subquery refers to the outer row.
const inStatus = (statuses: ReturnType<typeof sql>) => sql<number>`(select count(*)::int from applications a where a.campaign_id = "campaigns"."id" and a.status in (${statuses}))`;

export function listAgencyCampaigns(db: Db, actorId: string, agencyId: string) {
  return db.transaction(async (tx) => {
    await requireRole(tx, actorId, agencyId, [...EDITORS, "viewer"]);
    const rows = await tx.select({ id: s.campaigns.id, brandId: s.campaigns.brandId, brandName: sql<string | null>`(select b.name from agencies b where b.id = "campaigns"."brand_id")`, assignedAgencyId: s.campaigns.assignedAgencyId, assignmentStatus: s.campaigns.assignmentStatus, brandBudgetPaise: s.campaigns.brandBudgetPaise, prOn: s.campaigns.prOn, title: s.campaigns.title, status: s.campaigns.status, spots: s.campaigns.spots, coverAt: s.campaigns.coverAt, removed: sql<boolean>`"campaigns"."removed_at" is not null`,
      area: s.campaigns.area, deadline: s.campaigns.deadline, minPaise: s.campaigns.minPaise, maxPaise: s.campaigns.maxPaise, payType: s.campaigns.payType, barter: s.campaigns.barter,
      deliverables: s.campaigns.deliverables, city: s.campaigns.city, visitOn: s.campaigns.visitOn, postBy: s.campaigns.postBy, payWithinDays: s.campaigns.payWithinDays,
      waiting: inStatus(sql`'Applied', 'Shortlisted'`), applied: inStatus(sql`'Applied'`), shortlisted: inStatus(sql`'Shortlisted'`), filled: inStatus(sql`'Selected', 'Content Submitted', 'Approved', 'Paid'`),
      toReview: inStatus(sql`'Content Submitted'`), toPay: sql<number>`(select count(*)::int from applications a where a.campaign_id = "campaigns"."id" and a.status = 'Approved' and a.quote_paise > 0)` }).from(s.campaigns)
      .where(eq(s.campaigns.agencyId, agencyId)).orderBy(asc(s.campaigns.deadline), asc(s.campaigns.id)).limit(50);
    // Only the assigned agency reads the budget. A brand running its own campaign never sees it here.
    const items = rows.map((row) => row.assignedAgencyId === agencyId ? row : withoutBudget(row));
    return { items };
  });
}

// Notifications have no row rules, so every query here must filter on the signed-in user.
export function myNotifications(db: Db, userId: string, page: Page = { limit: 50 }) {
  return db.transaction(async (tx) => {
    const rows = await tx.select({ id: s.notifications.id, kind: s.notifications.kind, entityId: s.notifications.entityId, readAt: s.notifications.readAt, campaignTitle: sql<string>`coalesce("campaigns"."title", '')`, creatorName: s.users.name, campaignId: s.campaigns.id, createdAt: s.notifications.createdAt, agencyName: sql<string>`coalesce("agencies"."name", (select u.name from users u where u.id = "campaigns"."pr_owner_id"), '')` })
      .from(s.notifications)
      // A notification points at an application, a community post, a campaign,
      // or (PR role/shortlists) at a record with no campaign at all.
      .leftJoin(s.applications, eq(s.applications.id, s.notifications.entityId))
      .leftJoin(s.communityPosts, and(eq(s.communityPosts.id, s.notifications.entityId), isNull(s.communityPosts.removedAt)))
      .leftJoin(s.campaigns, or(eq(s.campaigns.id, s.applications.campaignId), eq(s.campaigns.id, s.communityPosts.campaignId), eq(s.campaigns.id, s.notifications.entityId)))
      .leftJoin(s.agencies, eq(s.agencies.id, s.campaigns.agencyId))
      .leftJoin(s.users, eq(s.users.id, s.applications.creatorId))
      .where(and(
        eq(s.notifications.userId, userId),
        page.cursor ? sql`(${s.notifications.createdAt}, ${s.notifications.id}) < (select "createdAt", id from notifications where id = ${page.cursor} and user_id = ${userId})` : undefined,
      ))
      .orderBy(desc(s.notifications.createdAt), desc(s.notifications.id)).limit(page.limit + 1);
    return paged(rows, page.limit);
  });
}
export async function readNotifications(db: Db, userId: string) {
  await db.update(s.notifications).set({ readAt: new Date() }).where(eq(s.notifications.userId, userId));
  return { ok: true };
}

export async function readNotification(db: Db, userId: string, notificationId: string) {
  await db.update(s.notifications).set({ readAt: new Date() }).where(and(eq(s.notifications.id, notificationId), eq(s.notifications.userId, userId), isNull(s.notifications.readAt)));
  return { ok: true };
}

// Saved campaigns have no row rules, so every query filters on the signed-in user.
/** Only campaigns that are still open are listed. */
export function savedList(db: Db, userId: string, page: Page = { limit: 50 }, today = todayIn()) {
  return db.transaction(async (tx) => {
    const rows = await tx.select(campaignColumns).from(s.savedCampaigns)
      .innerJoin(s.campaigns, eq(s.campaigns.id, s.savedCampaigns.campaignId))
      .leftJoin(s.agencies, eq(s.agencies.id, s.campaigns.agencyId))
      .where(and(eq(s.savedCampaigns.userId, userId), eq(s.campaigns.status, "published"), gte(s.campaigns.deadline, today),
        // A saved PR campaign disappears again once the saver leaves its circle.
        sql`("campaigns"."pr_owner_id" is null or "campaigns"."pr_owner_id" = ${userId} or exists (select 1 from campaign_circles cc join circle_members cm on cm.circle_id = cc.circle_id where cc.campaign_id = "campaigns"."id" and cm.user_id = ${userId}))`,
        page.cursor ? sql`(${s.savedCampaigns.createdAt}, ${s.savedCampaigns.campaignId}) < (select "createdAt", campaign_id from saved_campaigns where campaign_id = ${page.cursor} and user_id = ${userId})` : undefined))
      .orderBy(desc(s.savedCampaigns.createdAt), desc(s.savedCampaigns.campaignId)).limit(page.limit + 1);
    return paged(rows, page.limit);
  });
}
export async function setSaved(db: Db, userId: string, campaignId: string, on: boolean) {
  if (!on) await db.delete(s.savedCampaigns).where(and(eq(s.savedCampaigns.userId, userId), eq(s.savedCampaigns.campaignId, campaignId)));
  else {
    const [campaign] = await db.select({ id: s.campaigns.id, prOwnerId: s.campaigns.prOwnerId, status: s.campaigns.status }).from(s.campaigns).where(eq(s.campaigns.id, campaignId));
    if (!campaign || campaign.status !== "published" || !(await canSeeCampaign(db, userId, campaign))) throw new StatusError("NOT_FOUND");
    await db.insert(s.savedCampaigns).values({ userId, campaignId }).onConflictDoNothing();
  }
  return { ok: true };
}

/** One agency per person for now. It starts unverified. */
export function createAgency(db: Db, userId: string, name: string, kind: "agency" | "brand" = "agency", contact: { area?: string; phone?: string } = {}) {
  return db.transaction(async (tx) => {
    const [member] = await tx.select().from(s.agencyMembers).where(eq(s.agencyMembers.userId, userId));
    if (member) throw new StatusError("FORBIDDEN");
    await tx.select({ id: s.users.id }).from(s.users).where(eq(s.users.id, userId)).for("update");
    const [creator] = await tx.select({ userId: s.creatorProfiles.userId }).from(s.creatorProfiles).where(eq(s.creatorProfiles.userId, userId));
    if (creator) throw new StatusError("ROLE_TAKEN");
    if (await isPr(tx, userId)) throw new StatusError("PR_ACCOUNT");
    await requirePlace(tx, "agency");
    const [agency] = await tx.insert(s.agencies).values({ name, kind }).returning();
    await tx.insert(s.agencyMembers).values({ agencyId: agency!.id, userId, role: "owner" });
    if (contact.area || contact.phone) await tx.insert(s.agencyContacts).values({ agencyId: agency!.id, area: contact.area ?? "", phone: contact.phone ?? "" });
    await audit(tx, userId, "agency.created", agency!.id);
    return { id: agency!.id };
  });
}

// Platform admin. Admins are added by hand in the database, never through the API.
export async function requireAdmin(db: Db, userId: string) {
  const [admin] = await db.select().from(s.platformAdmins).where(eq(s.platformAdmins.userId, userId));
  if (!admin) throw new StatusError("FORBIDDEN");
}
/** Totals for the Admin page, read from our own tables. Nothing about visitors is collected. */
async function counts(db: Db, now = Date.now()) {
  const weekAgo = new Date(now - 7 * 86_400_000).toISOString();
  const [people] = await db.select({ total: count(), week: sql<number>`count(*) filter (where ${s.users.createdAt} >= ${weekAgo})`.mapWith(Number) }).from(s.users).where(isNull(s.users.deletedAt));
  const [creators] = await db.select({ total: count() }).from(s.creatorProfiles).innerJoin(s.users, eq(s.users.id, s.creatorProfiles.userId)).where(isNull(s.users.deletedAt));
  // A closed agency keeps its row but has no members.
  const [agencies] = await db.select({ total: count(), verified: sql<number>`count(*) filter (where ${s.agencies.approvalStatus} = 'approved')`.mapWith(Number) }).from(s.agencies).where(sql`exists (select 1 from agency_members m where m.agency_id = "agencies"."id")`);
  const [campaigns] = await db.select({ published: count() }).from(s.campaigns).where(eq(s.campaigns.status, "published"));
  const [applications] = await db.select({ total: count(), done: sql<number>`count(*) filter (where ${s.applications.status} in ('Approved', 'Paid'))`.mapWith(Number) }).from(s.applications);
  return { people: people!.total, newPeople: people!.week, creators: creators!.total, agencies: agencies!.total, verifiedAgencies: agencies!.verified, publishedCampaigns: campaigns!.published, applications: applications!.total, finishedWork: applications!.done };
}
// Admin lists. Names, states and dates only: no phone numbers, email addresses or profile details.
export async function adminUsers(db: Db, userId: string, page: Search) {
  await requireAdmin(db, userId);
  const rows = await db.select({
    id: s.users.id, name: s.users.name, createdAt: s.users.createdAt,
    suspended: sql<boolean>`"users"."suspended_at" is not null`,
    creator: sql<boolean>`exists (select 1 from creator_profiles p where p.user_id = "users"."id")`,
    agency: sql<boolean>`exists (select 1 from agency_members m where m.user_id = "users"."id")`,
  }).from(s.users)
    .where(and(isNull(s.users.deletedAt), page.q ? ilike(s.users.name, like(page.q)) : undefined, page.cursor ? sql`(${s.users.createdAt}, ${s.users.id}) < (select "createdAt", id from users where id = ${page.cursor})` : undefined))
    .orderBy(desc(s.users.createdAt), desc(s.users.id)).limit(page.limit + 1);
  return paged(rows, page.limit);
}

export async function adminAgencies(db: Db, userId: string, page: Search) {
  await requireAdmin(db, userId);
  const rows = await db.select({
    id: s.agencies.id, name: s.agencies.name, verifiedAt: s.agencies.verifiedAt,
    kind: s.agencies.kind, category: s.agencies.category, approvalStatus: s.agencies.approvalStatus, rejectionReason: s.agencies.rejectionReason,
    panLast4: s.agencies.panLast4, panSeen: sql<boolean>`"agencies"."pan_seen_at" is not null`, proofUploaded: sql<boolean>`"agencies"."proof_file_key" is not null`, plan: s.agencies.plan,
    members: sql<number>`(select count(*)::int from agency_members m where m.agency_id = "agencies"."id")`,
    campaigns: sql<number>`(select count(*)::int from campaigns c where c.agency_id = "agencies"."id")`,
  }).from(s.agencies)
    .where(and(page.q ? ilike(s.agencies.name, like(page.q)) : undefined, page.cursor ? sql`(${s.agencies.name}, ${s.agencies.id}) > (select name, id from agencies where id = ${page.cursor})` : undefined))
    .orderBy(asc(s.agencies.name), asc(s.agencies.id)).limit(page.limit + 1);
  return paged(rows, page.limit);
}

export async function adminCampaigns(db: Db, userId: string, page: Search) {
  await requireAdmin(db, userId);
  const rows = await db.select({
    id: s.campaigns.id, title: s.campaigns.title, agencyName: sql<string>`coalesce("agencies"."name", (select u.name from users u where u.id = "campaigns"."pr_owner_id"))`, prOwnerId: s.campaigns.prOwnerId, visibility: s.campaigns.visibility, status: s.campaigns.status, deadline: s.campaigns.deadline,
    removed: sql<boolean>`"campaigns"."removed_at" is not null`,
    featured: sql<boolean>`"campaigns"."featured_at" is not null`,
    applications: sql<number>`(select count(*)::int from applications a where a.campaign_id = "campaigns"."id" and a.status <> 'Withdrawn')`,
  }).from(s.campaigns)
    .leftJoin(s.agencies, eq(s.agencies.id, s.campaigns.agencyId))
    .where(and(page.q ? or(ilike(s.campaigns.title, like(page.q)), ilike(s.agencies.name, like(page.q))) : undefined, page.cursor ? sql`(${s.campaigns.deadline}, ${s.campaigns.id}) < (select deadline, id from campaigns where id = ${page.cursor})` : undefined))
    .orderBy(desc(s.campaigns.deadline), desc(s.campaigns.id)).limit(page.limit + 1);
  return paged(rows, page.limit);
}

export async function adminQueue(db: Db, userId: string) {
  await requireAdmin(db, userId);
  const agencies = await db.select({ id: s.agencies.id, name: s.agencies.name, kind: s.agencies.kind, category: s.agencies.category, approvalStatus: s.agencies.approvalStatus, rejectionReason: s.agencies.rejectionReason, panLast4: s.agencies.panLast4, panSeen: sql<boolean>`"agencies"."pan_seen_at" is not null`, proofUploaded: sql<boolean>`"agencies"."proof_file_key" is not null`, plan: s.agencies.plan }).from(s.agencies).where(and(ne(s.agencies.approvalStatus, "approved"), sql`exists (select 1 from agency_members m where m.agency_id = "agencies"."id")`)).limit(50);
  const rows = await db.select({ id: s.reports.id, reason: s.reports.reason, post: s.communityPosts.body, reply: s.communityComments.body, rating: s.reviews.rating, review: s.reviews.comment, agencyName: s.agencies.name, about: s.agencies.about, website: s.agencies.website, photoOf: s.reports.photoOf, creatorName: s.users.name, photoAt: s.creatorProfiles.photoAt, agencyId: s.reports.agencyId, logoAt: s.agencies.logoAt, coverOf: s.reports.coverOf, coverTitle: s.campaigns.title, coverAt: s.campaigns.coverAt }).from(s.reports)
    .leftJoin(s.campaigns, eq(s.campaigns.id, s.reports.coverOf))
    .leftJoin(s.users, eq(s.users.id, s.reports.photoOf))
    .leftJoin(s.creatorProfiles, eq(s.creatorProfiles.userId, s.reports.photoOf))
    .leftJoin(s.agencies, eq(s.agencies.id, s.reports.agencyId))
    .leftJoin(s.communityPosts, eq(s.communityPosts.id, s.reports.postId))
    .leftJoin(s.communityComments, eq(s.communityComments.id, s.reports.commentId))
    .leftJoin(s.reviews, and(eq(s.reviews.applicationId, s.reports.reviewApplicationId), eq(s.reviews.byAgency, s.reports.reviewByAgency)))
    .where(isNull(s.reports.resolvedAt)).orderBy(asc(s.reports.createdAt)).limit(50);
  const reports = rows.map((r) => ({
    id: r.id, reason: r.reason,
    imageKey: r.photoOf && r.photoAt ? photoKey(r.photoOf) : r.coverOf && r.coverAt ? coverKey(r.coverOf) : r.agencyId && r.logoAt ? logoKey(r.agencyId) : null,
    kind: r.photoOf !== null ? "creator photo" : r.coverOf !== null ? "campaign cover" : r.agencyName !== null ? "agency profile" : r.post !== null ? "post" : r.reply !== null ? "reply" : "review",
    body: r.photoOf !== null ? `${r.creatorName}${r.photoAt ? "" : " (photo already removed)"}` : r.coverOf !== null ? `${r.coverTitle}${r.coverAt ? "" : " (cover already removed)"}` : r.agencyName !== null ? `${r.agencyName}: ${r.about} ${r.website}` : r.post ?? r.reply ?? `${r.rating} out of 5. ${r.review ?? ""}`,
  }));
  const activity = await db.select({ id: s.auditLogs.id, action: s.auditLogs.action, actorName: s.users.name, entityId: s.auditLogs.entityId, createdAt: s.auditLogs.createdAt }).from(s.auditLogs)
    .innerJoin(s.users, eq(s.users.id, s.auditLogs.actorId))
    .orderBy(desc(s.auditLogs.createdAt), desc(s.auditLogs.id)).limit(50);
  const instagram = (await db.select({ userId: s.users.id, name: s.users.name, handle: s.creatorProfiles.instagram, followers: s.creatorProfiles.followers, verified: igVerified }).from(s.creatorProfiles)
    .innerJoin(s.users, eq(s.users.id, s.creatorProfiles.userId))
    .where(and(isNull(s.users.deletedAt), isNull(s.users.suspendedAt), sql`"creator_profiles"."ig_requested" = "creator_profiles"."instagram"`, sql`"creator_profiles"."instagram" <> ''`))
    .orderBy(asc(s.users.name)).limit(50)).map((r) => ({ ...r, code: instagramCode(r.userId) }));
  const limits = Object.fromEntries((await db.select().from(s.launchLimits)).map((l) => [l.kind, l.max])) as Partial<Record<"creator" | "agency", number>>;
  return { instagram, agencies, reports, activity, limits, counts: await counts(db), errors: await recentErrors(db),
    suspended: await db.select({ id: s.users.id, name: s.users.name }).from(s.users).where(and(isNotNull(s.users.suspendedAt), isNull(s.users.deletedAt))).limit(50) };
}
/** A lower number than the places already taken removes nobody. It only stops new ones. */
export async function setLimit(db: Db, adminId: string, kind: "creator" | "agency", max: number) {
  await requireAdmin(db, adminId);
  return db.transaction(async (tx) => {
    await tx.insert(s.launchLimits).values({ kind, max }).onConflictDoUpdate({ target: s.launchLimits.kind, set: { max } });
    await audit(tx, adminId, `limit.${kind}_changed`, adminId);
    return { ok: true };
  });
}
/** Approving also sets verifiedAt, so older reads stay in step. */
export function verifyAgency(db: Db, userId: string, agencyId: string) {
  return db.transaction(async (tx) => {
    await requireAdmin(tx, userId);
    const [agency] = await tx.update(s.agencies).set({ approvalStatus: "approved", rejectionReason: null, verifiedAt: new Date() }).where(eq(s.agencies.id, agencyId)).returning({ id: s.agencies.id });
    if (!agency) throw new StatusError("NOT_FOUND");
    await audit(tx, userId, "agency.approved", agencyId);
    return { ok: true };
  });
}

/** Rejecting needs a reason the organisation can read, and clears verifiedAt so it cannot publish. */
export async function rejectAgency(db: Db, userId: string, agencyId: string, reason: string) {
  if (!reason?.trim()) throw new StatusError("REASON_REQUIRED");
  return db.transaction(async (tx) => {
    await requireAdmin(tx, userId);
    const [agency] = await tx.update(s.agencies).set({ approvalStatus: "rejected", rejectionReason: reason.trim(), verifiedAt: null }).where(eq(s.agencies.id, agencyId)).returning({ id: s.agencies.id });
    if (!agency) throw new StatusError("NOT_FOUND");
    await audit(tx, userId, "agency.rejected", agencyId);
    return { ok: true };
  });
}

export function setPanSeen(db: Db, userId: string, agencyId: string, seen: boolean) {
  return db.transaction(async (tx) => {
    await requireAdmin(tx, userId);
    const [agency] = await tx.update(s.agencies).set({ panSeenAt: seen ? new Date() : null, panSeenBy: seen ? userId : null }).where(eq(s.agencies.id, agencyId)).returning({ id: s.agencies.id });
    if (!agency) throw new StatusError("NOT_FOUND");
    await audit(tx, userId, seen ? "agency.pan_seen" : "agency.pan_unseen", agencyId);
    return { ok: true };
  });
}

/** Design only for now: everyone is free at launch, and this switch is where paid plans will attach. */
export function setPlan(db: Db, userId: string, agencyId: string, plan: "free" | "paid") {
  return db.transaction(async (tx) => {
    await requireAdmin(tx, userId);
    const [agency] = await tx.update(s.agencies).set({ plan, planUpdatedAt: new Date() }).where(eq(s.agencies.id, agencyId)).returning({ id: s.agencies.id });
    if (!agency) throw new StatusError("NOT_FOUND");
    await audit(tx, userId, `agency.plan_${plan}`, agencyId);
    return { ok: true };
  });
}

/** Approved agencies a brand may assign. Names and categories only. */
export async function listAssignableAgencies(db: Db, actorId: string) {
  const [brand] = await db.select({ id: s.agencies.id }).from(s.agencyMembers)
    .innerJoin(s.agencies, eq(s.agencies.id, s.agencyMembers.agencyId))
    .where(and(eq(s.agencyMembers.userId, actorId), eq(s.agencies.kind, "brand"))).limit(1);
  if (!brand) throw new StatusError("NOT_FOUND");
  const items = await db.select({ id: s.agencies.id, name: s.agencies.name, category: s.agencies.category }).from(s.agencies)
    .where(and(eq(s.agencies.kind, "agency"), eq(s.agencies.approvalStatus, "approved"))).orderBy(asc(s.agencies.name)).limit(50);
  return { items };
}

/**
 * A brand owner or admin assigns its campaign to an agency. The brand stays the runner until the agency accepts.
 * Reassigning is allowed while pending or after a decline, never after acceptance.
 */
export function assignAgency(db: Db, actorId: string, campaignId: string, assignedAgencyId: string, brandBudgetPaise?: number | null) {
  return db.transaction(async (tx) => {
    const [campaign] = await tx.select().from(s.campaigns).where(eq(s.campaigns.id, campaignId)).for("update");
    if (!campaign || campaign.prOwnerId) throw new StatusError("NOT_FOUND");
    const brandId = campaign.brandId ?? campaign.agencyId!;
    await requireRole(tx, actorId, brandId, MANAGERS);
    const [brand] = await tx.select({ kind: s.agencies.kind }).from(s.agencies).where(eq(s.agencies.id, brandId));
    if (brand?.kind !== "brand") throw new StatusError("FORBIDDEN");
    if (campaign.assignmentStatus === "accepted") throw new StatusError("INVALID_TRANSITION");
    const [agency] = await tx.select({ kind: s.agencies.kind, approvalStatus: s.agencies.approvalStatus }).from(s.agencies).where(eq(s.agencies.id, assignedAgencyId));
    if (!agency || agency.kind !== "agency" || assignedAgencyId === brandId) throw new StatusError("FORBIDDEN");
    if (agency.approvalStatus !== "approved") throw new StatusError("AGENCY_NOT_VERIFIED");
    const [updated] = await tx.update(s.campaigns).set({ brandId, assignedAgencyId, assignmentStatus: "pending", assignmentRespondedAt: null, ...(brandBudgetPaise !== undefined ? { brandBudgetPaise } : {}) }).where(eq(s.campaigns.id, campaignId)).returning();
    await audit(tx, actorId, "campaign.agency_assigned", campaignId);
    return withoutBudget(updated!);
  });
}

/**
 * The assigned agency accepts or declines. Accepting makes it the runner.
 * Declining keeps the assigned agency on record with status declined, and the brand stays the runner.
 */
export function respondAssignment(db: Db, actorId: string, campaignId: string, accept: boolean) {
  return db.transaction(async (tx) => {
    const [campaign] = await tx.select().from(s.campaigns).where(eq(s.campaigns.id, campaignId)).for("update");
    if (!campaign?.assignedAgencyId) throw new StatusError("NOT_FOUND");
    await requireRole(tx, actorId, campaign.assignedAgencyId, MANAGERS);
    if (campaign.assignmentStatus !== "pending") throw new StatusError("INVALID_TRANSITION");
    const [updated] = await tx.update(s.campaigns).set(accept
      ? { agencyId: campaign.assignedAgencyId, assignmentStatus: "accepted", assignmentRespondedAt: new Date() }
      : { assignmentStatus: "declined", assignmentRespondedAt: new Date() }).where(eq(s.campaigns.id, campaignId)).returning();
    await audit(tx, actorId, accept ? "campaign.assignment_accepted" : "campaign.assignment_declined", campaignId);
    return withoutBudget(updated!);
  });
}

/** Campaigns assigned to this agency, with the budget only its own members may read. */
export function listAssignments(db: Db, actorId: string, agencyId: string) {
  return db.transaction(async (tx) => {
    await requireRole(tx, actorId, agencyId, [...EDITORS, "viewer"]);
    const items = await tx.select({ id: s.campaigns.id, title: s.campaigns.title, status: s.campaigns.status, deadline: s.campaigns.deadline, brandId: s.campaigns.brandId, brandName: s.agencies.name, assignmentStatus: s.campaigns.assignmentStatus, brandBudgetPaise: s.campaigns.brandBudgetPaise })
      .from(s.campaigns).leftJoin(s.agencies, eq(s.agencies.id, s.campaigns.brandId))
      .where(eq(s.campaigns.assignedAgencyId, agencyId)).orderBy(asc(s.campaigns.deadline), asc(s.campaigns.id)).limit(50);
    return { items };
  });
}
export function resolveReport(db: Db, userId: string, reportId: string, remove: boolean) {
  return db.transaction(async (tx) => {
    await requireAdmin(tx, userId);
    const [report] = await tx.update(s.reports).set({ resolvedAt: new Date() }).where(eq(s.reports.id, reportId)).returning();
    if (!report) throw new StatusError("NOT_FOUND");
    if (remove) {
      const removedAt = new Date();
      if (report.photoOf) await tx.update(s.creatorProfiles).set({ photoAt: null }).where(eq(s.creatorProfiles.userId, report.photoOf));
      else if (report.coverOf) await tx.update(s.campaigns).set({ coverAt: null }).where(eq(s.campaigns.id, report.coverOf));
      else if (report.agencyId) await tx.update(s.agencies).set({ about: "", website: "", logoAt: null }).where(eq(s.agencies.id, report.agencyId));
      else if (report.postId) await tx.update(s.communityPosts).set({ removedAt }).where(eq(s.communityPosts.id, report.postId));
      else if (report.commentId) await tx.update(s.communityComments).set({ removedAt, accepted: false }).where(eq(s.communityComments.id, report.commentId));
      else await tx.update(s.reviews).set({ removedAt }).where(and(eq(s.reviews.applicationId, report.reviewApplicationId!), eq(s.reviews.byAgency, report.reviewByAgency!)));
    }
    await audit(tx, userId, remove ? "report.content_removed" : "report.dismissed", reportId);
    // The caller deletes the stored file, which the database cannot do.
    const removedKeys = !remove ? [] : report.photoOf ? [photoKey(report.photoOf)] : report.coverOf ? [coverKey(report.coverOf)] : report.agencyId ? [logoKey(report.agencyId)] : [];
    return { ok: true, removedKeys };
  });
}

/** Stops the author of reported content from changing anything. They can still read, export and delete their account. */
export async function suspendReported(db: Db, userId: string, reportId: string) {
  await requireAdmin(db, userId);
  const [report] = await db.select().from(s.reports).where(eq(s.reports.id, reportId));
  if (!report) throw new StatusError("NOT_FOUND");
  // A profile or cover belongs to the whole agency, so there is no single author to suspend.
  if (report.agencyId || report.coverOf) throw new StatusError("FORBIDDEN");
  const [target] = report.photoOf ? [{ id: report.photoOf }]
    : report.postId ? await db.select({ id: s.communityPosts.authorId }).from(s.communityPosts).where(eq(s.communityPosts.id, report.postId))
    : report.commentId ? await db.select({ id: s.communityComments.authorId }).from(s.communityComments).where(eq(s.communityComments.id, report.commentId))
    : await db.select({ id: s.reviews.authorId }).from(s.reviews).where(and(eq(s.reviews.applicationId, report.reviewApplicationId!), eq(s.reviews.byAgency, report.reviewByAgency!)));
  const [admin] = await db.select().from(s.platformAdmins).where(eq(s.platformAdmins.userId, target!.id));
  if (admin) throw new StatusError("FORBIDDEN");
  await db.update(s.users).set({ suspendedAt: new Date() }).where(eq(s.users.id, target!.id));
  await audit(db, userId, "user.suspended", target!.id);
  // Also removes the reported content and closes the report.
  return resolveReport(db, userId, reportId, true);
}
export async function liftSuspension(db: Db, userId: string, targetId: string) {
  await requireAdmin(db, userId);
  await db.update(s.users).set({ suspendedAt: null }).where(eq(s.users.id, targetId));
  await audit(db, userId, "user.unsuspended", targetId);
  return { ok: true };
}
