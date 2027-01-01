"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { buttonClass } from "@/app/styles";

type Caption = { id: string; startMs: number; endMs: number; text: string };

export function VideoPlayer({
  videoUrl,
  fileName,
  captions,
}: {
  videoUrl: string | null;
  fileName: string;
  captions: Caption[];
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [showAll, setShowAll] = useState(true);
  const [current, setCurrent] = useState(() => captionAt(captions, 0));

  function syncCaption() {
    const video = videoRef.current;
    if (video) setCurrent(captionAt(captions, video.currentTime * 1000));
  }

  // The timeupdate event can be 250 ms late, so check every frame instead.
  useEffect(() => {
    if (!playing) return;
    let frame = requestAnimationFrame(function tick() {
      const video = videoRef.current;
      if (video) setCurrent(captionAt(captions, video.currentTime * 1000));
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, captions]);

  // Next.js keeps the page mounted but hidden after navigation, so the sound
  // would continue without this.
  useLayoutEffect(() => {
    const video = videoRef.current;
    return () => video?.pause();
  }, []);

  return (
    <>
      {videoUrl ? (
        <>
          <video
            ref={videoRef}
            src={videoUrl}
            controls
            playsInline
            preload="metadata"
            className="mx-auto aspect-[9/16] max-h-[70dvh] max-w-full bg-black"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onSeeking={syncCaption}
          />
          <a
            href={videoUrl}
            download={fileName}
            className={`${buttonClass} self-center`}
          >
            Download video
          </a>
        </>
      ) : (
        <p>This video has not been rendered yet.</p>
      )}
      <Captions
        captions={captions}
        current={current}
        showAll={showAll}
        onShowAllChange={setShowAll}
      />
    </>
  );
}

function Captions({
  captions,
  current,
  showAll,
  onShowAllChange,
}: {
  captions: Caption[];
  current: Caption | undefined;
  showAll: boolean;
  onShowAllChange: (showAll: boolean) => void;
}) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-lg font-bold">Captions</h2>
      {captions.length === 0 ? (
        <p>No captions yet.</p>
      ) : (
        <>
          <fieldset className="flex gap-4">
            <legend className="sr-only">Captions to show</legend>
            <label className="flex items-center gap-1">
              <input
                type="radio"
                name="captions"
                checked={showAll}
                onChange={() => onShowAllChange(true)}
              />
              All
            </label>
            <label className="flex items-center gap-1">
              <input
                type="radio"
                name="captions"
                checked={!showAll}
                onChange={() => onShowAllChange(false)}
              />
              Current only
            </label>
          </fieldset>
          {showAll ? (
            <ol className="flex flex-col gap-2">
              {captions.map((caption) => (
                <CaptionRow key={caption.id} caption={caption} />
              ))}
            </ol>
          ) : (
            <div className="min-h-12">
              {current && <CaptionRow caption={current} as="div" />}
            </div>
          )}
        </>
      )}
    </section>
  );
}

function CaptionRow({
  caption,
  as: Row = "li",
}: {
  caption: Caption;
  as?: "li" | "div";
}) {
  return (
    <Row className="flex gap-4">
      <span className="shrink-0 font-mono tabular-nums">
        {formatTime(caption.startMs)}
      </span>
      <span className="whitespace-pre-wrap">{caption.text}</span>
    </Row>
  );
}

function captionAt(captions: Caption[], ms: number) {
  return captions.find(({ startMs, endMs }) => startMs <= ms && ms < endMs);
}

// 83500 -> "1:23.5"
function formatTime(ms: number) {
  const tenths = Math.floor(ms / 100);
  const minutes = Math.floor(tenths / 600);
  const seconds = ((tenths % 600) / 10).toFixed(1).padStart(4, "0");
  return `${minutes}:${seconds}`;
}
