import "server-only";
import { and, asc, desc, eq, exists, gte, inArray, lt, sql } from "drizzle-orm";
import { db } from "./db";
import { caption, tag, video, videoTag } from "./db/schema";
import { TIME_ZONE } from "./format";
import type { VideoListParams, VideoSort } from "./video-list-params";

const PAGE_SIZE = 20;

export async function listVideos(userId: string, params: VideoListParams) {
  const { from, to, tags } = params;

  const where = and(
    eq(video.userId, userId),
    from ? gte(video.createdAt, startOfDay(from)) : undefined,
    // The end date is inclusive.
    to ? lt(video.createdAt, startOfDay(to, 1)) : undefined,
    // Match videos that have at least one of the selected tags.
    tags.length > 0
      ? exists(
          db
            .select({ id: tag.id })
            .from(videoTag)
            .innerJoin(tag, eq(tag.id, videoTag.tagId))
            .where(and(eq(videoTag.videoId, video.id), inArray(tag.name, tags))),
        )
      : undefined,
  );

  const total = await db.$count(video, where);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(params.page, pageCount);

  const videos = await db.query.video.findMany({
    where,
    with: { videoTags: { with: { tag: true } } },
    // The id keeps the order stable across pages when values are equal.
    orderBy: [...orderBy(params.sort), desc(video.id)],
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
  });

  return {
    videos: videos.map(({ videoTags, ...rest }) => ({
      ...rest,
      tags: tagNames(videoTags),
    })),
    total,
    page,
    pageCount,
  };
}

export async function getVideo(userId: string, slug: string) {
  const result = await db.query.video.findFirst({
    where: and(eq(video.userId, userId), eq(video.slug, slug)),
    with: {
      captions: { orderBy: asc(caption.startMs) },
      videoTags: { with: { tag: true } },
    },
  });
  if (!result) return null;

  const { videoTags, ...rest } = result;
  return { ...rest, tags: tagNames(videoTags) };
}

export async function listTagNames(userId: string) {
  const tags = await db
    .select({ name: tag.name })
    .from(tag)
    .where(eq(tag.userId, userId))
    .orderBy(sql`lower(${tag.name})`);
  return tags.map(({ name }) => name);
}

function orderBy(sort: VideoSort) {
  switch (sort) {
    case "created-asc":
      return [asc(video.createdAt)];
    case "created-desc":
      return [desc(video.createdAt)];
    case "updated-asc":
      return [asc(video.updatedAt)];
    case "updated-desc":
      return [desc(video.updatedAt)];
    // A video with several tags is placed by the tag that comes first in the
    // chosen direction. Videos without tags are always last.
    case "tag-asc":
      return [
        sql`${tagNameOf("min")} asc nulls last`,
        desc(video.createdAt),
      ];
    case "tag-desc":
      return [
        sql`${tagNameOf("max")} desc nulls last`,
        desc(video.createdAt),
      ];
  }
}

function tagNameOf(aggregate: "min" | "max") {
  return sql`(
    select ${sql.raw(aggregate)}(lower(t.name))
    from ${videoTag} vt
    join ${tag} t on t.id = vt.tag_id
    where vt.video_id = ${video.id}
  )`;
}

// Timestamps are stored in UTC without a time zone.
function startOfDay(date: string, addDays = 0) {
  return sql`((${date}::date + ${addDays}::int)::timestamp at time zone ${TIME_ZONE}) at time zone 'UTC'`;
}

function tagNames(videoTags: { tag: { name: string } }[]) {
  return videoTags
    .map(({ tag }) => tag.name)
    .sort((a, b) => a.localeCompare(b));
}
