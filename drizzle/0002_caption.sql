CREATE TABLE "caption" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"video_id" uuid NOT NULL,
	"start_ms" integer NOT NULL,
	"end_ms" integer NOT NULL,
	"text" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "caption_video_id_start_ms_unique" UNIQUE("video_id","start_ms"),
	CONSTRAINT "caption_time_range_check" CHECK ("caption"."start_ms" >= 0 and "caption"."end_ms" > "caption"."start_ms")
);
--> statement-breakpoint
ALTER TABLE "caption" ADD CONSTRAINT "caption_video_id_video_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."video"("id") ON DELETE cascade ON UPDATE no action;