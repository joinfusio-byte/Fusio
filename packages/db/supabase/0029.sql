-- Run once, after 0028.sql and BEFORE pushing the code that needs it.
begin;
ALTER TABLE "reports" DROP CONSTRAINT "report_one_target";
ALTER TABLE "reports" ADD COLUMN "photo_of" uuid;
ALTER TABLE "reports" ADD CONSTRAINT "reports_photo_of_users_id_fk" FOREIGN KEY ("photo_of") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
CREATE UNIQUE INDEX "one_open_report_each_photo" ON "reports" USING btree ("reporter_id","photo_of") WHERE resolved_at is null;
ALTER TABLE "reports" ADD CONSTRAINT "report_one_target" CHECK (num_nonnulls("reports"."post_id", "reports"."comment_id", "reports"."review_application_id", "reports"."agency_id", "reports"."photo_of") = 1);
insert into drizzle.__drizzle_migrations (hash, created_at) values ('644478b299458b8467f309346ae1566fe450d554a95101ed80d32f9fbe663fc1', 1798500015000);
commit;
select count(*) as new_columns from information_schema.columns where table_schema = 'public' and table_name = 'reports' and column_name = 'photo_of';
