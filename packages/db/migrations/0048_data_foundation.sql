-- Batch 1 data foundation: organisation approval, proof, PAN last 4, plan, and brand-to-agency assignment.
-- Run this once, before deploying the code. Existing verified organisations stay approved and keep publishing.
ALTER TABLE "agencies" ADD COLUMN "category" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "agencies" ADD COLUMN "approval_status" text DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE "agencies" ADD COLUMN "rejection_reason" text;--> statement-breakpoint
ALTER TABLE "agencies" ADD COLUMN "proof_file_key" text;--> statement-breakpoint
ALTER TABLE "agencies" ADD COLUMN "proof_uploaded_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "agencies" ADD COLUMN "pan_last4" text;--> statement-breakpoint
ALTER TABLE "agencies" ADD COLUMN "pan_seen_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "agencies" ADD COLUMN "pan_seen_by" uuid REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "agencies" ADD COLUMN "plan" text DEFAULT 'free' NOT NULL;--> statement-breakpoint
ALTER TABLE "agencies" ADD COLUMN "plan_updated_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "agencies" ADD CONSTRAINT "agencies_approval_check" CHECK ("agencies"."approval_status" in ('pending', 'approved', 'rejected'));--> statement-breakpoint
ALTER TABLE "agencies" ADD CONSTRAINT "agencies_plan_check" CHECK ("agencies"."plan" in ('free', 'paid'));--> statement-breakpoint
ALTER TABLE "agencies" ADD CONSTRAINT "agencies_pan_last4_check" CHECK ("agencies"."pan_last4" is null or char_length("agencies"."pan_last4") = 4);--> statement-breakpoint
UPDATE "agencies" SET "approval_status" = 'approved' WHERE "verified_at" IS NOT NULL;--> statement-breakpoint
ALTER TABLE "campaigns" ADD COLUMN "brand_id" uuid REFERENCES "agencies"("id");--> statement-breakpoint
ALTER TABLE "campaigns" ADD COLUMN "assigned_agency_id" uuid REFERENCES "agencies"("id");--> statement-breakpoint
ALTER TABLE "campaigns" ADD COLUMN "assignment_status" text DEFAULT 'none' NOT NULL;--> statement-breakpoint
ALTER TABLE "campaigns" ADD COLUMN "assignment_responded_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "campaigns" ADD COLUMN "brand_budget_paise" integer;--> statement-breakpoint
ALTER TABLE "campaigns" ADD CONSTRAINT "campaigns_assignment_check" CHECK ("campaigns"."assignment_status" in ('none', 'pending', 'accepted', 'declined'));--> statement-breakpoint
ALTER TABLE "campaigns" ADD CONSTRAINT "campaigns_brand_budget_check" CHECK ("campaigns"."brand_budget_paise" is null or "campaigns"."brand_budget_paise" >= 0);
