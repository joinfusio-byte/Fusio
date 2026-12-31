-- Batch 2 eight-step flow: runner marks Posted, then Verified. Paid stays in payments.
-- Run this once, before deploying the code.
ALTER TABLE "applications" ADD COLUMN "posted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "applications" ADD COLUMN "posted_by" uuid REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "applications" ADD COLUMN "verified_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "applications" ADD COLUMN "verified_by" uuid REFERENCES "users"("id");--> statement-breakpoint
UPDATE "applications" a SET "posted_at" = d.live_at FROM (SELECT DISTINCT ON (application_id) application_id, live_at FROM "deliverables" WHERE live_at IS NOT NULL ORDER BY application_id, "createdAt" DESC) d WHERE d.application_id = a.id AND a.posted_at IS NULL;
