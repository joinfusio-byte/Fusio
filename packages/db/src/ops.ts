import { and, desc, eq, gte, isNull, lt, sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as s from "./schema.ts";

type Db = PgDatabase<PgQueryResultHKT>;

/** Counts one request and returns the total for this key in this window. */
export async function hit(db: Db, key: string, window: number) {
  const [row] = await db.insert(s.rateHits).values({ key, window, count: 1 })
    .onConflictDoUpdate({ target: [s.rateHits.key, s.rateHits.window], set: { count: sql`${s.rateHits.count} + 1` } }).returning({ count: s.rateHits.count });
  // A new key also clears old windows, so the table stays small.
  if (row!.count === 1) await db.delete(s.rateHits).where(lt(s.rateHits.window, window - 1));
  return row!.count;
}
export async function saveError(db: Db, event: { requestId: string; name: string; path: string }) {
  await db.insert(s.errorEvents).values(event);
}
/** True when a server error was recorded since the given time. */
export async function errorsSince(db: Db, since: Date) {
  const rows = await db.select({ id: s.errorEvents.id }).from(s.errorEvents).where(gte(s.errorEvents.createdAt, since)).limit(1);
  return rows.length > 0;
}
export function recentErrors(db: Db) {
  return db.select().from(s.errorEvents).orderBy(desc(s.errorEvents.createdAt)).limit(20);
}

const KEPT_MS = 86_400_000;
// A request that never finished (the server stopped mid-way) can be tried again after this.
const STUCK_MS = 5 * 60_000;
const sameRequest = (userId: string, key: string) => and(eq(s.idempotencyKeys.userId, userId), eq(s.idempotencyKeys.key, key));

/** Reserves a retry key. "done" carries the answer given the first time. */
export async function claimRequest(db: Db, userId: string, key: string, fingerprint: string, now = Date.now()): Promise<{ state: "new" | "busy" | "mismatch" } | { state: "done"; response: unknown }> {
  await db.delete(s.idempotencyKeys).where(lt(s.idempotencyKeys.createdAt, new Date(now - KEPT_MS)));
  await db.delete(s.idempotencyKeys).where(and(sameRequest(userId, key), isNull(s.idempotencyKeys.response), lt(s.idempotencyKeys.createdAt, new Date(now - STUCK_MS))));
  const added = await db.insert(s.idempotencyKeys).values({ userId, key, fingerprint }).onConflictDoNothing().returning({ key: s.idempotencyKeys.key });
  if (added.length) return { state: "new" };
  const [row] = await db.select().from(s.idempotencyKeys).where(sameRequest(userId, key));
  if (!row) return { state: "busy" };
  if (row.fingerprint !== fingerprint) return { state: "mismatch" };
  return row.response === null ? { state: "busy" } : { state: "done", response: row.response };
}
export async function finishRequest(db: Db, userId: string, key: string, response: unknown) {
  await db.update(s.idempotencyKeys).set({ response }).where(sameRequest(userId, key));
}
/** The work failed, so the same key may run it again. */
export async function releaseRequest(db: Db, userId: string, key: string) {
  await db.delete(s.idempotencyKeys).where(sameRequest(userId, key));
}
