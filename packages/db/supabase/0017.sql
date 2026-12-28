-- Run once in the Supabase SQL Editor, after 0016.sql and BEFORE pushing the code that needs it.
begin;
ALTER TABLE "creator_profiles" ADD COLUMN "bio" text DEFAULT '' NOT NULL;
ALTER TABLE "creator_profiles" ADD COLUMN "portfolio" text DEFAULT '' NOT NULL;
ALTER TABLE "creator_profiles" ADD COLUMN "reel_paise" integer;
ALTER TABLE "creator_profiles" ADD COLUMN "story_paise" integer;
ALTER TABLE "creator_profiles" ADD COLUMN "post_paise" integer;
insert into drizzle.__drizzle_migrations (hash, created_at) values ('e3218c6b3e07279284ed61e07b33c61fb5cbafd3f537714331fc169742ad87ba', 1798500003000);
commit;
select count(*) as new_columns from information_schema.columns where table_schema = 'public' and table_name = 'creator_profiles' and column_name in ('bio','portfolio','reel_paise','story_paise','post_paise');
