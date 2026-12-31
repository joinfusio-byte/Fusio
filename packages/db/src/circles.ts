// Circles: hashtag communities. actorId and userId come from the verified login.
import { and, asc, count, eq, gte, inArray, isNull } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { StatusError, todayIn } from "./applications.ts";
import { circleAccess, circleRole, postsIn, requireCircleAccess } from "./community.ts";
import * as s from "./schema.ts";

type Db = PgDatabase<PgQueryResultHKT>;

async function requireAdmin(db: Db, userId: string) {
  const [admin] = await db.select().from(s.platformAdmins).where(eq(s.platformAdmins.userId, userId));
  if (!admin) throw new StatusError("FORBIDDEN");
}

/** Open circles with real member counts. Signed-out visitors see these too. */
export async function list(db: Db, userId: string | null) {
  const access = userId ? await circleAccess(db, userId) : "browse";
  if (access === "pr") throw new StatusError("CIRCLES_NOT_FOR_PR");
  const circles = await db.select({ id: s.circles.id, slug: s.circles.slug, name: s.circles.name, city: s.circles.city, description: s.circles.description }).from(s.circles)
    .where(isNull(s.circles.removedAt)).orderBy(asc(s.circles.name)).limit(100);
  const members = await db.select({ id: s.circleMembers.circleId, n: count() }).from(s.circleMembers).groupBy(s.circleMembers.circleId);
  const mine = userId ? await db.select({ id: s.circleMembers.circleId }).from(s.circleMembers).where(eq(s.circleMembers.userId, userId)) : [];
  return { items: circles.map((c) => ({ ...c, members: members.find((m) => m.id === c.id)?.n ?? 0, joined: access !== "browse" && mine.some((m) => m.id === c.id), canJoin: access === "eligible" || access === "admin" })) };
}

/** One circle. Posts, and so member names, are only for members and admins. */
export async function view(db: Db, userId: string | null, slug: string) {
  const access = userId ? await circleAccess(db, userId) : "browse";
  if (access === "pr") throw new StatusError("CIRCLES_NOT_FOR_PR");
  const [circle] = await db.select().from(s.circles).where(and(eq(s.circles.slug, slug), isNull(s.circles.removedAt)));
  if (!circle) throw new StatusError("NOT_FOUND");
  const [members] = await db.select({ n: count() }).from(s.circleMembers).where(eq(s.circleMembers.circleId, circle.id));
  const [joined] = userId ? await db.select().from(s.circleMembers).where(and(eq(s.circleMembers.circleId, circle.id), eq(s.circleMembers.userId, userId))) : [];
  const role = userId ? await circleRole(db, userId, circle.id) : "visitor";
  // PR campaigns posted in this circle are for its members only: non-members
  // browsing the circle never see their ids. Agency campaigns stay public.
  const memberView = role !== "visitor" || (userId !== null && access === "admin");
  const campaigns = await db.select({ id: s.campaigns.id, prOwnerId: s.campaigns.prOwnerId }).from(s.campaignCircles).innerJoin(s.campaigns, eq(s.campaigns.id, s.campaignCircles.campaignId))
    .where(and(eq(s.campaignCircles.circleId, circle.id), eq(s.campaigns.status, "published"), isNull(s.campaigns.removedAt), gte(s.campaigns.deadline, todayIn())));
  const visibleCampaigns = campaigns.filter((c) => !c.prOwnerId || memberView || c.prOwnerId === userId);
  return {
    id: circle.id, title: circle.name, subtitle: circle.description, members: members!.n, joined: access !== "browse" && !!joined, canJoin: access === "eligible" || access === "admin", role,
    campaignIds: visibleCampaigns.map((c) => c.id),
    posts: userId && role !== "visitor" ? await postsIn(db, userId, { campaignId: null, circleId: circle.id }, role) : [],
  };
}

export async function join(db: Db, userId: string, circleId: string) {
  await requireCircleAccess(db, userId);
  const [circle] = await db.select({ id: s.circles.id }).from(s.circles).where(and(eq(s.circles.id, circleId), isNull(s.circles.removedAt)));
  if (!circle) throw new StatusError("NOT_FOUND");
  await db.insert(s.circleMembers).values({ circleId, userId }).onConflictDoNothing();
  return { ok: true };
}
export async function leave(db: Db, userId: string, circleId: string) {
  await db.delete(s.circleMembers).where(and(eq(s.circleMembers.circleId, circleId), eq(s.circleMembers.userId, userId)));
  return { ok: true };
}

export async function create(db: Db, adminId: string, input: { name: string; description: string; city?: string }) {
  await requireAdmin(db, adminId);
  const slug = input.name.replace(/^#/, "");
  const made = await db.insert(s.circles).values({ slug, name: `#${slug}`, city: input.city || null, description: input.description }).onConflictDoNothing().returning({ id: s.circles.id });
  if (!made.length) throw new StatusError("CIRCLE_EXISTS");
  await db.insert(s.auditLogs).values({ actorId: adminId, action: "circle.created", entityId: made[0]!.id });
  return made[0]!;
}
/** The row and its posts are kept. */
export async function remove(db: Db, adminId: string, circleId: string) {
  await requireAdmin(db, adminId);
  const gone = await db.update(s.circles).set({ removedAt: new Date() }).where(and(eq(s.circles.id, circleId), isNull(s.circles.removedAt))).returning({ id: s.circles.id });
  if (!gone.length) throw new StatusError("NOT_FOUND");
  await db.insert(s.auditLogs).values({ actorId: adminId, action: "circle.removed", entityId: circleId });
  return { ok: true };
}

/** Replaces a campaign's circles. The caller has already checked that the user may edit this campaign. */
export async function setTargets(db: Db, campaignId: string, circleIds: string[]) {
  const ids = [...new Set(circleIds)];
  const open = ids.length ? await db.select({ id: s.circles.id }).from(s.circles).where(and(inArray(s.circles.id, ids), isNull(s.circles.removedAt))) : [];
  if (open.length !== ids.length) throw new StatusError("NOT_FOUND");
  await db.delete(s.campaignCircles).where(eq(s.campaignCircles.campaignId, campaignId));
  if (ids.length) await db.insert(s.campaignCircles).values(ids.map((circleId) => ({ campaignId, circleId })));
}
/** For the draft form. Only the campaign's own team, or its PR owner. */
export async function targets(db: Db, userId: string, campaignId: string) {
  const [own] = await db.select({ id: s.campaigns.id }).from(s.campaigns).where(and(eq(s.campaigns.id, campaignId), eq(s.campaigns.prOwnerId, userId)));
  const [team] = own ? [own] : await db.select({ id: s.campaigns.id }).from(s.campaigns).innerJoin(s.agencyMembers, eq(s.agencyMembers.agencyId, s.campaigns.agencyId))
    .where(and(eq(s.campaigns.id, campaignId), eq(s.agencyMembers.userId, userId)));
  if (!team) throw new StatusError("NOT_FOUND");
  const rows = await db.select({ id: s.campaignCircles.circleId }).from(s.campaignCircles).where(eq(s.campaignCircles.campaignId, campaignId));
  return { circleIds: rows.map((r) => r.id) };
}
