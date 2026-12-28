import { desc, lt, sql } from "drizzle-orm";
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
export function recentErrors(db: Db) {
  return db.select().from(s.errorEvents).orderBy(desc(s.errorEvents.createdAt)).limit(20);
}
