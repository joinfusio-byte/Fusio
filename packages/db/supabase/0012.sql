-- Run once in the Supabase SQL Editor.
begin;
CREATE TABLE "platform_admins" (
	"user_id" uuid PRIMARY KEY NOT NULL
);

ALTER TABLE "agencies" ADD COLUMN "verified_at" timestamp with time zone;
ALTER TABLE "reports" ADD COLUMN "resolved_at" timestamp with time zone;
ALTER TABLE "platform_admins" ADD CONSTRAINT "platform_admins_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "platform_admins" ENABLE ROW LEVEL SECURITY;

insert into drizzle.__drizzle_migrations (hash, created_at) values ('0eb8fd9420743c3e584eba25b48d967b0920a3ddece7b1055974271f925c58a3', 1798456541640);
commit;
select count(*) as tables_created from pg_tables where schemaname = 'public';
