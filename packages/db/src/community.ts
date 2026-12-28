import { and, eq, inArray } from "drizzle-orm";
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
  if (!post || !canRead(role, post.type)) throw new StatusError("NOT_FOUND");
  return role;
}

export async function join(db: Db, userId: string, campaignId: string) {
  const [campaign] = await db.select().from(s.campaigns).where(and(eq(s.campaigns.id, campaignId), eq(s.campaigns.status, "published")));
  if (!campaign) throw new StatusError("NOT_FOUND");
  await db.insert(s.campaignMembers).values({ campaignId, userId }).onConflictDoNothing();
}
export async function listPosts(db: Db, userId: string, campaignId: string, type: Type) {
  if (!canRead(await roleIn(db, userId, campaignId), type)) throw new StatusError("NOT_FOUND");
  return db.select().from(s.communityPosts).where(and(eq(s.communityPosts.campaignId, campaignId), eq(s.communityPosts.type, type))).limit(50);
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
