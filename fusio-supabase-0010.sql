-- Run once in the Supabase SQL Editor.
begin;
CREATE TABLE "saved_campaigns" (
	"user_id" uuid NOT NULL,
	"campaign_id" uuid NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "saved_campaigns_user_id_campaign_id_pk" PRIMARY KEY("user_id","campaign_id")
);

ALTER TABLE "campaigns" ADD COLUMN "category" text DEFAULT 'Other' NOT NULL;
ALTER TABLE "campaigns" ADD COLUMN "deliverables" text DEFAULT '' NOT NULL;
ALTER TABLE "campaigns" ADD COLUMN "min_followers" integer DEFAULT 0 NOT NULL;
ALTER TABLE "campaigns" ADD COLUMN "max_followers" integer;
ALTER TABLE "saved_campaigns" ADD CONSTRAINT "saved_campaigns_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "saved_campaigns" ADD CONSTRAINT "saved_campaigns_campaign_id_campaigns_id_fk" FOREIGN KEY ("campaign_id") REFERENCES "public"."campaigns"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "saved_campaigns" ENABLE ROW LEVEL SECURITY;

insert into drizzle.__drizzle_migrations (hash, created_at) values ('248deba1f38f4a9e05fea4eb5b43a87268992f2ef221d8422a39a99f310ebc05', 1798455740391);
commit;
select count(*) as tables_created from pg_tables where schemaname = 'public';
