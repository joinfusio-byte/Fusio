ALTER TABLE "campaigns" ADD COLUMN "pay_type" text DEFAULT 'paid' NOT NULL;--> statement-breakpoint
ALTER TABLE "campaigns" ADD COLUMN "barter" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "campaigns" DROP CONSTRAINT "pay_range";--> statement-breakpoint
ALTER TABLE "applications" DROP CONSTRAINT "quote_positive";--> statement-breakpoint
ALTER TABLE "campaigns" ADD CONSTRAINT "pay_type_known" CHECK ("campaigns"."pay_type" in ('paid', 'barter', 'mixed'));--> statement-breakpoint
ALTER TABLE "campaigns" ADD CONSTRAINT "pay_range" CHECK (case when "campaigns"."pay_type" = 'barter' then "campaigns"."min_paise" = 0 and "campaigns"."max_paise" = 0 else "campaigns"."min_paise" > 0 and "campaigns"."max_paise" >= "campaigns"."min_paise" end);--> statement-breakpoint
ALTER TABLE "applications" ADD CONSTRAINT "quote_not_negative" CHECK ("applications"."quote_paise" >= 0);