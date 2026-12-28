-- Run once, after 0030.sql and BEFORE pushing the code that needs it.
begin;
ALTER TABLE "creator_profiles" ADD COLUMN "avg_views" integer;
ALTER TABLE "creator_profiles" ADD COLUMN "engagement_rate" real;
insert into drizzle.__drizzle_migrations (hash, created_at) values ('e1e10bab1f9ac692b1f630c11bd58f0220d7fd81042b1176f5f2b70fa8bb16b6', 1798500017000);
commit;
select count(*) as new_columns from information_schema.columns where table_schema = 'public' and table_name = 'creator_profiles' and column_name in ('avg_views', 'engagement_rate');
