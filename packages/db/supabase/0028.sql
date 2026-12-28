-- Run once, after 0027.sql and BEFORE pushing the code that needs it.
begin;
ALTER TABLE "creator_profiles" ADD COLUMN "photo_at" timestamp with time zone;
insert into drizzle.__drizzle_migrations (hash, created_at) values ('8267a3018539e8b497b29c06d83b88b93082a78765054958874d3683c6e2fc52', 1798500014000);
commit;
select count(*) as new_columns from information_schema.columns where table_schema = 'public' and table_name = 'creator_profiles' and column_name = 'photo_at';
