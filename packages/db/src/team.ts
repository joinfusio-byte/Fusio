// Agency team: invite links, member list and removal.
import { createHash, randomBytes } from "node:crypto";
import { and, asc, eq } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { isPr, StatusError } from "./applications.ts";
import * as s from "./schema.ts";

type Db = PgDatabase<PgQueryResultHKT>;
type Invited = "admin" | "member" | "viewer";
const hash = (token: string) => createHash("sha256").update(token).digest("hex");

async function roleOf(db: Db, userId: string, agencyId: string) {
  const [row] = await db.select({ role: s.agencyMembers.role }).from(s.agencyMembers).where(and(eq(s.agencyMembers.agencyId, agencyId), eq(s.agencyMembers.userId, userId)));
  return row?.role;
}
/** Owners manage everyone below them. Admins manage members and viewers. */
const manages = (mine: string | undefined, other: string) => (mine === "owner" && other !== "owner") || (mine === "admin" && (other === "member" || other === "viewer"));

export async function team(db: Db, userId: string, agencyId: string) {
  const mine = await roleOf(db, userId, agencyId);
  if (!mine) throw new StatusError("NOT_FOUND");
  const rows = await db.select({ userId: s.agencyMembers.userId, role: s.agencyMembers.role, name: s.users.name }).from(s.agencyMembers)
    .innerJoin(s.users, eq(s.users.id, s.agencyMembers.userId)).where(eq(s.agencyMembers.agencyId, agencyId)).orderBy(asc(s.users.name));
  return { items: rows.map((r) => ({ ...r, removable: manages(mine, r.role) })) };
}
export async function createInvite(db: Db, userId: string, agencyId: string, role: Invited) {
  const mine = await roleOf(db, userId, agencyId);
  if (!mine) throw new StatusError("NOT_FOUND");
  if (!manages(mine, role)) throw new StatusError("FORBIDDEN");
  const token = randomBytes(32).toString("base64url");
  await db.insert(s.agencyInvites).values({ agencyId, role, createdBy: userId, tokenHash: hash(token), expiresAt: new Date(Date.now() + 7 * 86_400_000) });
  await db.insert(s.auditLogs).values({ actorId: userId, action: "agency.invited", entityId: agencyId });
  return { token };
}
export function acceptInvite(db: Db, userId: string, token: string) {
  return db.transaction(async (tx) => {
    const [invite] = await tx.select().from(s.agencyInvites).where(eq(s.agencyInvites.tokenHash, hash(token))).for("update");
    // The sender must still be allowed to invite. This also stops links after removal or closing.
    if (!invite || invite.usedAt || invite.expiresAt < new Date() || !manages(await roleOf(tx, invite.createdBy, invite.agencyId), invite.role)) throw new StatusError("INVITE_INVALID");
    const [member] = await tx.select().from(s.agencyMembers).where(eq(s.agencyMembers.userId, userId));
    if (member) throw new StatusError("ALREADY_IN_AGENCY");
    await tx.select({ id: s.users.id }).from(s.users).where(eq(s.users.id, userId)).for("update");
    const [creator] = await tx.select({ userId: s.creatorProfiles.userId }).from(s.creatorProfiles).where(eq(s.creatorProfiles.userId, userId));
    if (creator) throw new StatusError("ROLE_TAKEN");
    if (await isPr(tx, userId)) throw new StatusError("PR_ACCOUNT");
    await tx.insert(s.agencyMembers).values({ agencyId: invite.agencyId, userId, role: invite.role });
    await tx.update(s.agencyInvites).set({ usedAt: new Date() }).where(eq(s.agencyInvites.id, invite.id));
    await tx.insert(s.auditLogs).values({ actorId: userId, action: "agency.joined", entityId: invite.agencyId });
    return { ok: true };
  });
}
export async function removeMember(db: Db, userId: string, agencyId: string, memberId: string) {
  const mine = await roleOf(db, userId, agencyId);
  const theirs = await roleOf(db, memberId, agencyId);
  if (!mine || !theirs) throw new StatusError("NOT_FOUND");
  if (!manages(mine, theirs)) throw new StatusError("FORBIDDEN");
  await db.delete(s.agencyMembers).where(and(eq(s.agencyMembers.agencyId, agencyId), eq(s.agencyMembers.userId, memberId)));
  await db.insert(s.auditLogs).values({ actorId: userId, action: "agency.member_removed", entityId: agencyId });
  return { ok: true };
}
