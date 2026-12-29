CREATE TABLE "list_options" (
	"kind" text NOT NULL,
	"name" text NOT NULL,
	"position" integer GENERATED ALWAYS AS IDENTITY (sequence name "list_options_position_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	CONSTRAINT "list_options_kind_name_pk" PRIMARY KEY("kind","name"),
	CONSTRAINT "list_options_kind" CHECK ("list_options"."kind" in ('category', 'city'))
);
--> statement-breakpoint
ALTER TABLE "list_options" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE UNIQUE INDEX "list_options_name" ON "list_options" USING btree ("kind",lower("name"));--> statement-breakpoint
INSERT INTO "list_options" ("kind", "name") VALUES ('category', 'Food'), ('category', 'Beauty'), ('category', 'Fashion'), ('category', 'Lifestyle'), ('city', 'Coimbatore');