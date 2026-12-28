-- Run once, after 0020.sql and BEFORE pushing the code that needs it.
begin;
CREATE TABLE "agency_invites" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"agency_id" uuid NOT NULL,
	"token_hash" text NOT NULL,
	"role" text NOT NULL,
	"created_by" uuid NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"used_at" timestamp with time zone,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "agency_invites_token_hash_unique" UNIQUE("token_hash")
);

ALTER TABLE "agency_invites" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "agency_invites" ADD CONSTRAINT "agency_invites_agency_id_agencies_id_fk" FOREIGN KEY ("agency_id") REFERENCES "public"."agencies"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "agency_invites" ADD CONSTRAINT "agency_invites_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
insert into drizzle.__drizzle_migrations (hash, created_at) values ('ec095543638ac2f6dc17d94cf74b8b64fe9226c679d0b893668f63d620ec4515', 1798500007000);
commit;
select count(*) as new_tables from information_schema.tables where table_schema = 'public' and table_name = 'agency_invites';
