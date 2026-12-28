-- Run once in the Supabase SQL Editor, after 0013.sql and BEFORE pushing the code that needs it.
begin;
do $$ begin
  if to_regclass('public.post_votes') is null then raise exception 'Run 0013.sql first.'; end if;
end $$;
ALTER TABLE "users" ADD COLUMN "deleted_at" timestamp with time zone;
insert into drizzle.__drizzle_migrations (hash, created_at) values ('3d3d82b9ef61749337f5493aaf6b4d90bfd174d89e4eb0f9f99af35293ebb6e5', 1798500000000);
commit;
select count(*) as deleted_at_columns from information_schema.columns where table_schema = 'public' and table_name = 'users' and column_name = 'deleted_at';
