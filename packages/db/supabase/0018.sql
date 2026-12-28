-- Run once, after 0017.sql and BEFORE pushing the code that needs it.
begin;
ALTER TABLE "reports" ALTER COLUMN "post_id" DROP NOT NULL;
ALTER TABLE "community_comments" ADD COLUMN "removed_at" timestamp with time zone;
ALTER TABLE "reports" ADD COLUMN "comment_id" uuid;
ALTER TABLE "reports" ADD COLUMN "review_application_id" uuid;
ALTER TABLE "reports" ADD COLUMN "review_by_agency" boolean;
ALTER TABLE "reviews" ADD COLUMN "removed_at" timestamp with time zone;
ALTER TABLE "reports" ADD CONSTRAINT "reports_comment_id_community_comments_id_fk" FOREIGN KEY ("comment_id") REFERENCES "public"."community_comments"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "reports" ADD CONSTRAINT "reports_review_application_id_review_by_agency_reviews_application_id_by_agency_fk" FOREIGN KEY ("review_application_id","review_by_agency") REFERENCES "public"."reviews"("application_id","by_agency") ON DELETE no action ON UPDATE no action;
CREATE UNIQUE INDEX "one_report_each_comment" ON "reports" USING btree ("reporter_id","comment_id");
CREATE UNIQUE INDEX "one_report_each_review" ON "reports" USING btree ("reporter_id","review_application_id");
ALTER TABLE "reports" ADD CONSTRAINT "report_one_target" CHECK (num_nonnulls("reports"."post_id", "reports"."comment_id", "reports"."review_application_id") = 1);
CREATE POLICY "comments_not_removed" ON "community_comments" AS RESTRICTIVE FOR SELECT TO app_user USING (removed_at IS NULL);
CREATE POLICY "reviews_not_removed" ON "reviews" AS RESTRICTIVE FOR SELECT TO app_user USING (removed_at IS NULL);
insert into drizzle.__drizzle_migrations (hash, created_at) values ('948dd76491d326476658b6030f3f5fd481debcc8f76cbfa8d764458977dfa164', 1798500004000);
commit;
select count(*) as new_columns from information_schema.columns where table_schema = 'public' and column_name in ('removed_at','comment_id','review_application_id','review_by_agency') and table_name in ('community_comments','reports','reviews');
