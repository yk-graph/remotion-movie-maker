import { relations, sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth-schema";

const timestamps = {
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
};

export const video = pgTable(
  "video",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    description: text("description"),
    // URL or public path of the rendered MP4. Empty until the video is rendered.
    videoUrl: text("video_url"),
    ...timestamps,
  },
  (table) => [index("video_user_id_idx").on(table.userId)],
);

export const tag = pgTable(
  "tag",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    ...timestamps,
  },
  (table) => [unique("tag_user_id_name_unique").on(table.userId, table.name)],
);

export const videoTag = pgTable(
  "video_tag",
  {
    videoId: uuid("video_id")
      .notNull()
      .references(() => video.id, { onDelete: "cascade" }),
    tagId: uuid("tag_id")
      .notNull()
      .references(() => tag.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.videoId, table.tagId] }),
    index("video_tag_tag_id_idx").on(table.tagId),
  ],
);

// Text shown on screen and read aloud. Times match Remotion's Caption type.
export const caption = pgTable(
  "caption",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    videoId: uuid("video_id")
      .notNull()
      .references(() => video.id, { onDelete: "cascade" }),
    startMs: integer("start_ms").notNull(),
    endMs: integer("end_ms").notNull(),
    text: text("text").notNull(),
    ...timestamps,
  },
  (table) => [
    unique("caption_video_id_start_ms_unique").on(table.videoId, table.startMs),
    check(
      "caption_time_range_check",
      sql`${table.startMs} >= 0 and ${table.endMs} > ${table.startMs}`,
    ),
  ],
);

export const videoRelations = relations(video, ({ many }) => ({
  videoTags: many(videoTag),
  captions: many(caption),
}));

export const captionRelations = relations(caption, ({ one }) => ({
  video: one(video, { fields: [caption.videoId], references: [video.id] }),
}));

export const tagRelations = relations(tag, ({ many }) => ({
  videoTags: many(videoTag),
}));

export const videoTagRelations = relations(videoTag, ({ one }) => ({
  video: one(video, { fields: [videoTag.videoId], references: [video.id] }),
  tag: one(tag, { fields: [videoTag.tagId], references: [tag.id] }),
}));
