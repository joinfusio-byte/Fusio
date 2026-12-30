-- Private contact details for publisher verification. Run this before deploying the code.
begin;
CREATE TABLE "agency_contacts" (
	"agency_id" uuid PRIMARY KEY NOT NULL REFERENCES "agencies"("id") ON DELETE cascade,
	"area" text DEFAULT '' NOT NULL,
	"phone" text DEFAULT '' NOT NULL
);
--> statement-breakpoint
ALTER TABLE "agency_contacts" ENABLE ROW LEVEL SECURITY;
insert into drizzle.__drizzle_migrations (hash, created_at) values ('7dac7dc3fac97a7a0acb6f952d4d403cd6e3daacecbc484c30edeb3ef86c2940', 1798700000000);
commit;
