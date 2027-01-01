import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { formatDateTime } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { getVideo } from "@/lib/videos";
import { TagList } from "../tag-list";
import { VideoPlayer } from "./video-player";

export default function VideoPage({ params }: PageProps<"/videos/[slug]">) {
  return (
    <>
      <Link href="/videos" className="underline">
        Back to videos
      </Link>
      <Suspense fallback={<p>Loading...</p>}>
        <VideoDetail params={params} />
      </Suspense>
    </>
  );
}

async function VideoDetail({
  params,
}: Pick<PageProps<"/videos/[slug]">, "params">) {
  const user = await requireUser();
  const { slug } = await params;
  const video = await getVideo(user.id, decodeURIComponent(slug));
  if (!video) notFound();

  return (
    <>
      <title>{`${video.title} | Remotion Movie Maker`}</title>
      <h1 className="text-2xl font-bold">{video.title}</h1>
      <TagList tags={video.tags} />
      {video.description && (
        <p className="whitespace-pre-wrap">{video.description}</p>
      )}
      <p className="text-sm">
        Created {formatDateTime(video.createdAt)} / Updated{" "}
        {formatDateTime(video.updatedAt)}
      </p>
      <VideoPlayer
        videoUrl={video.videoUrl}
        fileName={`${video.slug}.mp4`}
        captions={video.captions.map(({ id, startMs, endMs, text }) => ({
          id,
          startMs,
          endMs,
          text,
        }))}
      />
    </>
  );
}
