"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RecapPhoto } from "@/lib/vol1-media";

const PAGE = 18;

export default function PhotoGallery({
  photos,
  allUrl,
  allCount,
}: {
  photos: RecapPhoto[];
  allUrl: string;
  allCount: number;
}) {
  const [shown, setShown] = useState(PAGE);
  const [open, setOpen] = useState<number | null>(null);
  const touchX = useRef<number | null>(null);

  const close = useCallback(() => setOpen(null), []);
  const step = useCallback(
    (d: number) => setOpen((i) => (i === null ? i : (i + d + photos.length) % photos.length)),
    [photos.length]
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Preload the neighbours so next / previous feel instant.
    [1, -1].forEach((d) => {
      const img = new Image();
      img.src = photos[(open + d + photos.length) % photos.length].src;
    });
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, close, step, photos]);

  const current = open === null ? null : photos[open];

  return (
    <div className="gallery">
      <div className="gallery-grid">
        {photos.slice(0, shown).map((p, i) => (
          <button key={p.src} type="button" className="gallery-item" onClick={() => setOpen(i)} aria-label={`Open photo: ${p.alt}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.thumb} alt={p.alt} width={p.w} height={p.h} loading={i < 6 ? "eager" : "lazy"} decoding="async" />
          </button>
        ))}
      </div>
      <div className="gallery-actions">
        {shown < photos.length && (
          <button type="button" className="btn btn-primary" onClick={() => setShown((n) => n + PAGE)}>
            Show more photos
          </button>
        )}
        <a className="btn btn-ghost" href={allUrl} target="_blank" rel="noopener">
          See all {allCount} photos ↗
        </a>
      </div>

      {current && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          onClick={(e) => e.target === e.currentTarget && close()}
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
            touchX.current = null;
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={current.src} className="lightbox-img" src={current.src} alt={current.alt} width={current.w} height={current.h} />
          <button type="button" className="lightbox-btn close" onClick={close} aria-label="Close">
            ✕
          </button>
          <button type="button" className="lightbox-btn prev" onClick={() => step(-1)} aria-label="Previous photo">
            ‹
          </button>
          <button type="button" className="lightbox-btn next" onClick={() => step(1)} aria-label="Next photo">
            ›
          </button>
          <p className="lightbox-count">
            {(open ?? 0) + 1} / {photos.length}
          </p>
        </div>
      )}
    </div>
  );
}
