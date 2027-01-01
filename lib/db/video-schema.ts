import { relations } from "drizzle-orm";
import {
  index,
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

export const videoRelations = relations(video, ({ many }) => ({
  videoTags: many(videoTag),
}));

export const tagRelations = relations(tag, ({ many }) => ({
  videoTags: many(videoTag),
}));

export const videoTagRelations = relations(videoTag, ({ one }) => ({
  video: one(video, { fields: [videoTag.videoId], references: [video.id] }),
  tag: one(tag, { fields: [videoTag.tagId], references: [tag.id] }),
}));
