-- Run once in the Supabase SQL Editor, after 0014.sql and BEFORE pushing the code that needs it.
begin;
ALTER TABLE "creator_profiles" ADD COLUMN "instagram" text DEFAULT '' NOT NULL;
ALTER TABLE "campaigns" ADD COLUMN "description" text DEFAULT '' NOT NULL;
insert into drizzle.__drizzle_migrations (hash, created_at) values ('cf98dd817baebe9f90031bd054498dcfe95a02c8cd55a00a7edce881c3938bc3', 1798500001000);
commit;
select count(*) as new_columns from information_schema.columns where table_schema = 'public' and ((table_name = 'creator_profiles' and column_name = 'instagram') or (table_name = 'campaigns' and column_name = 'description'));
