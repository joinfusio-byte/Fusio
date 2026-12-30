ALTER TABLE "agencies" ADD COLUMN "kind" text DEFAULT 'agency' NOT NULL;
--> statement-breakpoint
ALTER TABLE "agencies" ADD CONSTRAINT "agencies_kind_check" CHECK ("kind" in ('agency', 'brand'));
