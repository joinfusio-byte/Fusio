/** Seeded soft-launch data uses fixed ids starting d0000000- (packages/db/supabase/dummy-seed.sql).
 *  Every screen that shows a seeded row marks it with <DummyBadge />. Dummy data is never deleted from the UI. */
export const isDummy = (id?: string | null) => !!id && id.startsWith("d0000000-");
