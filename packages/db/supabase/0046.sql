-- Work Passport tools: media kit link and invoices. Run this once, before deploying the code.
begin;
ALTER TABLE "creator_profiles" ADD COLUMN "kit_code" text;
--> statement-breakpoint
ALTER TABLE "creator_profiles" ADD CONSTRAINT "creator_profiles_kit_code_unique" UNIQUE("kit_code");
--> statement-breakpoint
CREATE TABLE "invoices" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"creator_id" uuid NOT NULL REFERENCES "creator_profiles"("user_id"),
	"application_id" uuid REFERENCES "applications"("id"),
	"number" integer NOT NULL,
	"from_name" text NOT NULL,
	"bill_to" text NOT NULL,
	"description" text NOT NULL,
	"amount_paise" integer NOT NULL,
	"gstin" text,
	"gst_bps" integer,
	"issued_on" date NOT NULL,
	"cancelled_at" timestamp with time zone,
	CONSTRAINT "invoice_amount" CHECK ("amount_paise" > 0),
	CONSTRAINT "invoice_gst" CHECK ("gst_bps" is null or ("gstin" is not null and "gst_bps" between 1 and 4000))
);
--> statement-breakpoint
CREATE UNIQUE INDEX "invoice_number" ON "invoices" ("creator_id", "number");
--> statement-breakpoint
ALTER TABLE "invoices" ENABLE ROW LEVEL SECURITY;
insert into drizzle.__drizzle_migrations (hash, created_at) values ('af899c0f18ddaa1a3f8e3de78d2b0ceb0a37269bd7cb1d2993619d7f1669670b', 1799200000000);
commit;
