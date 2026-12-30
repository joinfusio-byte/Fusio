import { and, eq, gt, inArray, isNull } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as s from "./schema.ts";

type Db = PgDatabase<PgQueryResultHKT, Record<string, unknown>>;
type Device = { endpoint: string; p256dh: string; auth: string };

/** A shared phone belongs to whoever signed in on it last. */
export async function saveDevice(db: Db, userId: string, d: Device) {
  await db.insert(s.pushSubscriptions).values({ userId, ...d }).onConflictDoUpdate({ target: s.pushSubscriptions.endpoint, set: { userId, p256dh: d.p256dh, auth: d.auth } });
  return { ok: true };
}
export async function removeDevice(db: Db, userId: string, endpoint: string) {
  await db.delete(s.pushSubscriptions).where(and(eq(s.pushSubscriptions.endpoint, endpoint), eq(s.pushSubscriptions.userId, userId)));
  return { ok: true };
}
export async function dropDevice(db: Db, endpoint: string) {
  await db.delete(s.pushSubscriptions).where(eq(s.pushSubscriptions.endpoint, endpoint));
}
/** Marks unsent notifications as sent and returns where to send them, so two requests cannot send one twice. */
export async function claimUnsent(db: Db) {
  const rows = await db.update(s.notifications).set({ pushedAt: new Date() })
    .where(and(isNull(s.notifications.pushedAt), gt(s.notifications.createdAt, new Date(Date.now() - 86_400_000))))
    .returning({ userId: s.notifications.userId, kind: s.notifications.kind });
  if (!rows.length) return [];
  const users = [...new Set(rows.map((r) => r.userId))];
  const devices = await db.select().from(s.pushSubscriptions).where(inArray(s.pushSubscriptions.userId, users));
  const members = await db.select({ userId: s.agencyMembers.userId }).from(s.agencyMembers).where(inArray(s.agencyMembers.userId, users));
  const agency = new Set(members.map((m) => m.userId));
  return rows.flatMap((r) => devices.filter((d) => d.userId === r.userId).map((device) => ({ device, kind: r.kind, agency: agency.has(r.userId) })));
}
export function adminDevices(db: Db) {
  return db.select({ endpoint: s.pushSubscriptions.endpoint, p256dh: s.pushSubscriptions.p256dh, auth: s.pushSubscriptions.auth })
    .from(s.pushSubscriptions).innerJoin(s.platformAdmins, eq(s.platformAdmins.userId, s.pushSubscriptions.userId));
}
