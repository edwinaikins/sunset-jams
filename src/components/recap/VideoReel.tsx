"use client";

import { useEffect, useRef, useState } from "react";
import type { RecapVideo } from "@/lib/vol1-media";

// Warm the cache with the playlist and first low-res chunk as soon as someone
// hovers or touches a video, so pressing play starts almost instantly.
const warmed = new Set<string>();
function warm(src: string) {
  if (warmed.has(src)) return;
  warmed.add(src);
  const base = src.replace(/master\.m3u8$/, "");
  [src, `${base}360/index.m3u8`, `${base}360/s000.ts`].forEach((u) => {
    fetch(u, { priority: "low" } as RequestInit).catch(() => {});
  });
}

function Player({ video }: { video: RecapVideo }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const hlsRef = useRef<any>(null);

  useEffect(() => () => hlsRef.current?.destroy(), []);

  async function start() {
    const el = ref.current;
    if (!el) return;
    setPlaying(true);
    if (el.canPlayType("application/vnd.apple.mpegurl")) {
      // Safari / iPhone: native HLS.
      el.src = video.src;
    } else {
      const { default: Hls } = await import("hls.js");
      if (!Hls.isSupported()) {
        setError(true);
        return;
      }
      const hls = new Hls({ startLevel: 0, capLevelToPlayerSize: true, maxBufferLength: 20 });
      hlsRef.current = hls;
      hls.on(Hls.Events.ERROR, (_e: unknown, data: any) => {
        if (data?.fatal) setError(true);
      });
      hls.loadSource(video.src);
      hls.attachMedia(el);
    }
    el.play().catch(() => {});
  }

  return (
    <figure className={`reel-card ${video.orientation}`}>
      <div className="reel-frame" onPointerEnter={() => warm(video.src)} onTouchStart={() => warm(video.src)}>
        <video
          ref={ref}
          poster={video.poster}
          playsInline
          controls={playing}
          preload="none"
          aria-label={`${video.title} — Sunset Jams Vol. 1 video`}
        />
        {!playing && (
          <button type="button" className="reel-play" onClick={start} aria-label={`Play ${video.title}`}>
            <span className="reel-play-btn" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="28" height="28">
                <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
              </svg>
            </span>
            <span className="reel-duration">{video.duration}</span>
          </button>
        )}
        {error && <p className="reel-error">This video couldn’t play here. Try another browser.</p>}
      </div>
      <figcaption>
        <strong>{video.title}</strong>
        <span>{video.caption}</span>
      </figcaption>
    </figure>
  );
}

export default function VideoReel({ videos }: { videos: RecapVideo[] }) {
  const land = videos.filter((v) => v.orientation === "landscape");
  const port = videos.filter((v) => v.orientation === "portrait");
  return (
    <div className="reel">
      {land.map((v) => (
        <Player key={v.id} video={v} />
      ))}
      {port.length > 0 && (
        <div className="reel-portraits">
          {port.map((v) => (
            <Player key={v.id} video={v} />
          ))}
        </div>
      )}
    </div>
  );
}
