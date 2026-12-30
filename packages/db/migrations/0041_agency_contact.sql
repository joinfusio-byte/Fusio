CREATE TABLE "agency_contacts" (
	"agency_id" uuid PRIMARY KEY NOT NULL REFERENCES "agencies"("id") ON DELETE cascade,
	"area" text DEFAULT '' NOT NULL,
	"phone" text DEFAULT '' NOT NULL
);
--> statement-breakpoint
ALTER TABLE "agency_contacts" ENABLE ROW LEVEL SECURITY;
