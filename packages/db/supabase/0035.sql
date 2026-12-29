-- Run once, after 0034.sql and BEFORE pushing the code that needs it.
begin;
CREATE TABLE "list_options" (
	"kind" text NOT NULL,
	"name" text NOT NULL,
	"position" integer GENERATED ALWAYS AS IDENTITY (sequence name "list_options_position_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	CONSTRAINT "list_options_kind_name_pk" PRIMARY KEY("kind","name"),
	CONSTRAINT "list_options_kind" CHECK ("list_options"."kind" in ('category', 'city'))
);

ALTER TABLE "list_options" ENABLE ROW LEVEL SECURITY;
CREATE UNIQUE INDEX "list_options_name" ON "list_options" USING btree ("kind",lower("name"));
INSERT INTO "list_options" ("kind", "name") VALUES ('category', 'Food'), ('category', 'Beauty'), ('category', 'Fashion'), ('category', 'Lifestyle'), ('city', 'Coimbatore');
insert into drizzle.__drizzle_migrations (hash, created_at) values ('80bf0ef79edac9e522f008cbdfc8e2ae69417eef23c532c24702d22cb24e16ea', 1798500021000);
commit;
select count(*) as listed from list_options;
