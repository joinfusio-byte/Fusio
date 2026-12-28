ALTER TABLE "reports" ALTER COLUMN "post_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "community_comments" ADD COLUMN "removed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "reports" ADD COLUMN "comment_id" uuid;--> statement-breakpoint
ALTER TABLE "reports" ADD COLUMN "review_application_id" uuid;--> statement-breakpoint
ALTER TABLE "reports" ADD COLUMN "review_by_agency" boolean;--> statement-breakpoint
ALTER TABLE "reviews" ADD COLUMN "removed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_comment_id_community_comments_id_fk" FOREIGN KEY ("comment_id") REFERENCES "public"."community_comments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_review_application_id_review_by_agency_reviews_application_id_by_agency_fk" FOREIGN KEY ("review_application_id","review_by_agency") REFERENCES "public"."reviews"("application_id","by_agency") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "one_report_each_comment" ON "reports" USING btree ("reporter_id","comment_id");--> statement-breakpoint
CREATE UNIQUE INDEX "one_report_each_review" ON "reports" USING btree ("reporter_id","review_application_id");--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "report_one_target" CHECK (num_nonnulls("reports"."post_id", "reports"."comment_id", "reports"."review_application_id") = 1);--> statement-breakpoint
CREATE POLICY "comments_not_removed" ON "community_comments" AS RESTRICTIVE FOR SELECT TO app_user USING (removed_at IS NULL);--> statement-breakpoint
CREATE POLICY "reviews_not_removed" ON "reviews" AS RESTRICTIVE FOR SELECT TO app_user USING (removed_at IS NULL);
