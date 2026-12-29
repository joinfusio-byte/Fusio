-- Run once, after 0035.sql and BEFORE pushing the code that needs it.
begin;
ALTER TABLE "campaigns" ADD COLUMN "removed_at" timestamp with time zone;
insert into drizzle.__drizzle_migrations (hash, created_at) values ('d3856dc88b62d7c3a75f49ad0541e73abff6e20fd4176848e1e669a5af6a509b', 1798500022000);
commit;
select count(*) as new_columns from information_schema.columns where table_schema = 'public' and table_name = 'campaigns' and column_name = 'removed_at';
