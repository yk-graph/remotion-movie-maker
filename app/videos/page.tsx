import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { formatDateTime } from "@/lib/format";
import { requireUser } from "@/lib/session";
import {
  parseVideoListParams,
  videoListHref,
  type VideoListParams,
} from "@/lib/video-list-params";
import { listTagNames, listVideos } from "@/lib/videos";
import { FilterForm } from "./filter-form";
import { TagList } from "./tag-list";

export const metadata: Metadata = { title: "Videos | Remotion Movie Maker" };

export default function VideosPage({ searchParams }: PageProps<"/videos">) {
  return (
    <>
      <h1 className="text-2xl font-bold">Videos</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <VideoList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function VideoList({
  searchParams,
}: Pick<PageProps<"/videos">, "searchParams">) {
  const user = await requireUser();
  const params = parseVideoListParams(await searchParams);
  const [tagNames, { videos, total, page, pageCount }] = await Promise.all([
    listTagNames(user.id),
    listVideos(user.id, params),
  ]);

  return (
    <>
      <FilterForm params={params} tagNames={tagNames} />
      <p>
        {total} {total === 1 ? "video" : "videos"}
      </p>
      <ul className="flex flex-col divide-y border-y">
        {videos.map((video) => (
          <li key={video.id} className="flex flex-col gap-2 py-4">
            <Link
              href={`/videos/${encodeURIComponent(video.slug)}`}
              className="text-lg font-bold underline"
            >
              {video.title}
            </Link>
            <TagList tags={video.tags} />
            <p className="text-sm">
              Created {formatDateTime(video.createdAt)} / Updated{" "}
              {formatDateTime(video.updatedAt)}
            </p>
          </li>
        ))}
      </ul>
      {pageCount > 1 && (
        <Pagination params={params} page={page} pageCount={pageCount} />
      )}
    </>
  );
}

function Pagination({
  params,
  page,
  pageCount,
}: {
  params: VideoListParams;
  page: number;
  pageCount: number;
}) {
  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-center gap-4"
    >
      {page > 1 && (
        <Link
          href={videoListHref({ ...params, page: page - 1 })}
          className="underline"
        >
          Previous
        </Link>
      )}
      <span>
        Page {page} of {pageCount}
      </span>
      {page < pageCount && (
        <Link
          href={videoListHref({ ...params, page: page + 1 })}
          className="underline"
        >
          Next
        </Link>
      )}
    </nav>
  );
}
