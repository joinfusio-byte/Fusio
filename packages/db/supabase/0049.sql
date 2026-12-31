-- Batch 2 eight-step flow. Run this once in the Supabase SQL editor, before deploying the code.
begin;
ALTER TABLE "applications" ADD COLUMN "posted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "applications" ADD COLUMN "posted_by" uuid REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "applications" ADD COLUMN "verified_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "applications" ADD COLUMN "verified_by" uuid REFERENCES "users"("id");--> statement-breakpoint
UPDATE "applications" a SET "posted_at" = d.live_at FROM (SELECT DISTINCT ON (application_id) application_id, live_at FROM "deliverables" WHERE live_at IS NOT NULL ORDER BY application_id, "createdAt" DESC) d WHERE d.application_id = a.id AND a.posted_at IS NULL;
insert into drizzle.__drizzle_migrations (hash, created_at) values ('0dd626434d13ba1a4c71100cf4916a00708bf9fee7e2a7c6c0e7394cc8d68348', 1799500000000) on conflict do nothing;
commit;
