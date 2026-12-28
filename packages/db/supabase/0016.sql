-- Run once in the Supabase SQL Editor, after 0015.sql and BEFORE pushing the code that needs it.
begin;
CREATE TABLE "reviews" (
	"application_id" uuid NOT NULL,
	"by_agency" boolean NOT NULL,
	"agency_id" uuid NOT NULL,
	"creator_id" uuid NOT NULL,
	"author_id" uuid NOT NULL,
	"rating" smallint NOT NULL,
	"comment" text DEFAULT '' NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reviews_application_id_by_agency_pk" PRIMARY KEY("application_id","by_agency"),
	CONSTRAINT "review_rating" CHECK ("reviews"."rating" between 1 and 5)
);
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_application_id_applications_id_fk" FOREIGN KEY ("application_id") REFERENCES "public"."applications"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_agency_id_agencies_id_fk" FOREIGN KEY ("agency_id") REFERENCES "public"."agencies"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_creator_id_users_id_fk" FOREIGN KEY ("creator_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
CREATE INDEX "reviews_agency" ON "reviews" USING btree ("agency_id");
CREATE INDEX "reviews_creator" ON "reviews" USING btree ("creator_id");
ALTER TABLE "reviews" ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON "reviews" TO app_user;
CREATE POLICY "reviews_read" ON "reviews" FOR SELECT TO app_user USING (true);
insert into drizzle.__drizzle_migrations (hash, created_at) values ('588cedac5267e911fd8643421f63c9bc75cd445d5844701c2b68c0119dd09a1d', 1798500002000);
commit;
select count(*) as review_tables from information_schema.tables where table_schema = 'public' and table_name = 'reviews';
