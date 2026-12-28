import { and, asc, desc, eq, inArray, isNull, or } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { StatusError } from "./applications.ts";
import * as s from "./schema.ts";

type Db = PgDatabase<PgQueryResultHKT>;
type Type = (typeof s.postType.enumValues)[number];

async function roleIn(db: Db, userId: string, campaignId: string) {
  const [agency] = await db.select({ role: s.agencyMembers.role }).from(s.campaigns).innerJoin(s.agencyMembers, eq(s.agencyMembers.agencyId, s.campaigns.agencyId)).where(and(eq(s.campaigns.id, campaignId), eq(s.agencyMembers.userId, userId)));
  if (agency) return agency.role === "viewer" ? "reader" : "agency";
  const [selected] = await db.select().from(s.applications).where(and(eq(s.applications.campaignId, campaignId), eq(s.applications.creatorId, userId), inArray(s.applications.status, ["Selected", "Content Submitted", "Approved", "Paid"])));
  if (selected) return "selected";
  const [joined] = await db.select().from(s.campaignMembers).where(and(eq(s.campaignMembers.campaignId, campaignId), eq(s.campaignMembers.userId, userId)));
  return joined ? "member" : "visitor";
}
const canRead = (role: string, type: Type) => role !== "visitor" && (type !== "selected" || role !== "member");
const clean = (text: string) => {
  const body = text.trim();
  if (!body || body.length > 1000) throw new StatusError("INVALID_TRANSITION");
  return body;
};
async function readablePost(db: Db, userId: string, postId: string) {
  const [post] = await db.select().from(s.communityPosts).where(eq(s.communityPosts.id, postId));
  const role = post ? await roleIn(db, userId, post.campaignId) : "visitor";
  if (!post || post.removedAt || !canRead(role, post.type)) throw new StatusError("NOT_FOUND");
  return role;
}

export async function join(db: Db, userId: string, campaignId: string) {
  const [campaign] = await db.select().from(s.campaigns).where(and(eq(s.campaigns.id, campaignId), eq(s.campaigns.status, "published")));
  if (!campaign) throw new StatusError("NOT_FOUND");
  await db.insert(s.campaignMembers).values({ campaignId, userId }).onConflictDoNothing();
}
export async function listPosts(db: Db, userId: string, campaignId: string, type: Type) {
  if (!canRead(await roleIn(db, userId, campaignId), type)) throw new StatusError("NOT_FOUND");
  return db.select().from(s.communityPosts).where(and(eq(s.communityPosts.campaignId, campaignId), eq(s.communityPosts.type, type), isNull(s.communityPosts.removedAt))).limit(50);
}
export async function addPost(db: Db, userId: string, campaignId: string, type: Type, text: string) {
  const role = await roleIn(db, userId, campaignId);
  if (!canRead(role, type)) throw new StatusError("NOT_FOUND");
  if (role === "reader" || (type === "announcement" && role !== "agency")) throw new StatusError("INVALID_TRANSITION");
  const [post] = await db.insert(s.communityPosts).values({ campaignId, authorId: userId, type, body: clean(text) }).returning();
  return post!;
}
export async function addComment(db: Db, userId: string, postId: string, text: string) {
  if ((await readablePost(db, userId, postId)) === "reader") throw new StatusError("INVALID_TRANSITION");
  await db.insert(s.communityComments).values({ postId, authorId: userId, body: clean(text) });
}
export async function report(db: Db, userId: string, postId: string, reason: string) {
  await readablePost(db, userId, postId);
  await db.insert(s.reports).values({ reporterId: userId, postId, reason: clean(reason) }).onConflictDoNothing();
}

/** Everything one screen needs. Visitors get their role and no posts. */
export async function room(db: Db, userId: string, campaignId: string) {
  const [campaign] = await db.select({ title: s.campaigns.title, status: s.campaigns.status, agencyName: s.agencies.name }).from(s.campaigns)
    .innerJoin(s.agencies, eq(s.agencies.id, s.campaigns.agencyId)).where(eq(s.campaigns.id, campaignId));
  const role = campaign ? await roleIn(db, userId, campaignId) : "visitor";
  if (!campaign || (campaign.status === "draft" && role !== "agency" && role !== "reader")) throw new StatusError("NOT_FOUND");
  const rows = await db.select({ id: s.communityPosts.id, type: s.communityPosts.type, body: s.communityPosts.body, pinned: s.communityPosts.pinned, author: s.users.name })
    .from(s.communityPosts).innerJoin(s.users, eq(s.users.id, s.communityPosts.authorId))
    .where(and(eq(s.communityPosts.campaignId, campaignId), isNull(s.communityPosts.removedAt)))
    .orderBy(desc(s.communityPosts.pinned), desc(s.communityPosts.createdAt)).limit(100);
  const visible = rows.filter((p) => canRead(role, p.type));
  const replies = visible.length ? await db.select({ postId: s.communityComments.postId, body: s.communityComments.body, author: s.users.name })
    .from(s.communityComments).innerJoin(s.users, eq(s.users.id, s.communityComments.authorId))
    .where(inArray(s.communityComments.postId, visible.map((p) => p.id))).orderBy(asc(s.communityComments.createdAt)) : [];
  return { ...campaign, role, posts: visible.map((p) => ({ ...p, replies: replies.filter((r) => r.postId === p.id) })) };
}
/** Campaigns the user joined or was selected for. */
export async function myCommunities(db: Db, userId: string) {
  const joined = db.select({ id: s.campaignMembers.campaignId }).from(s.campaignMembers).where(eq(s.campaignMembers.userId, userId));
  const selected = db.select({ id: s.applications.campaignId }).from(s.applications).where(and(eq(s.applications.creatorId, userId), inArray(s.applications.status, ["Selected", "Content Submitted", "Approved", "Paid"])));
  const items = await db.select({ id: s.campaigns.id, title: s.campaigns.title, agencyName: s.agencies.name }).from(s.campaigns)
    .innerJoin(s.agencies, eq(s.agencies.id, s.campaigns.agencyId)).where(or(inArray(s.campaigns.id, joined), inArray(s.campaigns.id, selected))).limit(50);
  return { items };
}
/** Pin or remove. Removal keeps the row. */
export async function moderate(db: Db, userId: string, postId: string, change: { pinned?: boolean; removed?: boolean }) {
  if ((await readablePost(db, userId, postId)) !== "agency") throw new StatusError("FORBIDDEN");
  await db.update(s.communityPosts).set({ pinned: change.pinned, removedAt: change.removed ? new Date() : undefined }).where(eq(s.communityPosts.id, postId));
}
