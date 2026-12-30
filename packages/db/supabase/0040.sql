-- Agency or brand. Run this before pushing the code.
begin;
ALTER TABLE "agencies" ADD COLUMN "kind" text DEFAULT 'agency' NOT NULL;
--> statement-breakpoint
ALTER TABLE "agencies" ADD CONSTRAINT "agencies_kind_check" CHECK ("kind" in ('agency', 'brand'));
insert into drizzle.__drizzle_migrations (hash, created_at) values ('adbb23602318ff223f0fad238006cf1259aba4916e7e8bf45011e07851ff26d2', 1798600000000);
commit;
