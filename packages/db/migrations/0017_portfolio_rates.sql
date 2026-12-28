ALTER TABLE "creator_profiles" ADD COLUMN "bio" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "creator_profiles" ADD COLUMN "portfolio" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "creator_profiles" ADD COLUMN "reel_paise" integer;--> statement-breakpoint
ALTER TABLE "creator_profiles" ADD COLUMN "story_paise" integer;--> statement-breakpoint
ALTER TABLE "creator_profiles" ADD COLUMN "post_paise" integer;