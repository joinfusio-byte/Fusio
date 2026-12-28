-- Run once, after 0021.sql and BEFORE pushing the code that needs it.
begin;
ALTER TABLE "users" ADD COLUMN "suspended_at" timestamp with time zone;
insert into drizzle.__drizzle_migrations (hash, created_at) values ('47b662fbb0e69e16e30b42b804fb9c71d6b80aa137852df5beadd27791631f13', 1798500008000);
commit;
select count(*) as new_columns from information_schema.columns where table_schema = 'public' and table_name = 'users' and column_name = 'suspended_at';
