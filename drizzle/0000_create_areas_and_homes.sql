CREATE TABLE "areas" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "areas_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"slug" text NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "areas_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "homes" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "homes_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"area_id" integer NOT NULL,
	"price_sek" integer NOT NULL,
	"size_sqm" integer NOT NULL,
	"rooms" integer NOT NULL,
	"monthly_fee_sek" integer NOT NULL,
	"yearly_running_cost_sek" integer NOT NULL,
	"build_year" integer NOT NULL,
	CONSTRAINT "homes_slug_unique" UNIQUE("slug"),
	CONSTRAINT "homes_price_positive" CHECK ("homes"."price_sek" > 0),
	CONSTRAINT "homes_size_positive" CHECK ("homes"."size_sqm" > 0),
	CONSTRAINT "homes_rooms_positive" CHECK ("homes"."rooms" > 0),
	CONSTRAINT "homes_fee_not_negative" CHECK ("homes"."monthly_fee_sek" >= 0),
	CONSTRAINT "homes_running_cost_not_negative" CHECK ("homes"."yearly_running_cost_sek" >= 0)
);
--> statement-breakpoint
ALTER TABLE "homes" ADD CONSTRAINT "homes_area_id_areas_id_fk" FOREIGN KEY ("area_id") REFERENCES "public"."areas"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "homes_area_size_idx" ON "homes" USING btree ("area_id","size_sqm");