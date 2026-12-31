-- Batch 4 money records. Run this once in the Supabase SQL editor, before deploying the code.
begin;
CREATE TABLE "agency_invoices" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "agency_id" uuid NOT NULL REFERENCES "agencies"("id"),
  "brand_id" uuid NOT NULL REFERENCES "agencies"("id"),
  "campaign_id" uuid REFERENCES "campaigns"("id"),
  "number" integer NOT NULL,
  "from_name" text NOT NULL,
  "bill_to" text NOT NULL,
  "description" text NOT NULL,
  "amount_paise" integer NOT NULL,
  "gstin" text,
  "gst_bps" integer,
  "issued_on" date NOT NULL,
  "paid_at" timestamp with time zone,
  "cancelled_at" timestamp with time zone,
  CONSTRAINT "agency_invoice_amount" CHECK ("amount_paise" > 0),
  CONSTRAINT "agency_invoice_gst" CHECK ("gst_bps" IS NULL OR ("gstin" IS NOT NULL AND "gst_bps" BETWEEN 1 AND 4000))
);--> statement-breakpoint
CREATE UNIQUE INDEX "agency_invoice_number" ON "agency_invoices" ("agency_id", "number");--> statement-breakpoint
CREATE INDEX "agency_invoices_brand" ON "agency_invoices" ("brand_id", "issued_on");--> statement-breakpoint
CREATE INDEX "agency_invoices_campaign" ON "agency_invoices" ("campaign_id");--> statement-breakpoint
ALTER TABLE "agency_invoices" ENABLE ROW LEVEL SECURITY;
insert into drizzle.__drizzle_migrations (hash, created_at) values ('2bb3da636dd27dd6841511198866cfc9c9e41e0dded6026df717d42c04039471', 1799600000000) on conflict do nothing;
commit;
