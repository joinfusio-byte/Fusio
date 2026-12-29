-- Run once, after 0033.sql and BEFORE pushing the code that needs it.
begin;
ALTER TABLE "creator_profiles" ADD COLUMN "ig_requested" text;
ALTER TABLE "creator_profiles" ADD COLUMN "ig_verified" text;
insert into drizzle.__drizzle_migrations (hash, created_at) values ('c4c5f8cd6aa813df08cde3a756a97986228236753a6876811ab2050dd7829daf', 1798500020000);
commit;
select count(*) as new_columns from information_schema.columns where table_schema = 'public' and table_name = 'creator_profiles' and column_name in ('ig_requested', 'ig_verified');
