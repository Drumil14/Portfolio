"use client";

import { useEffect, useRef, useState } from "react";
import type { MediaRef } from "@/lib/work/case-studies/types";

/**
 * Reusable media frame for the case study. Reserves a fixed aspect-ratio box
 * so the layout is stable before real assets exist. Supports neutral
 * placeholders, lazy images, and muted/looping videos that play only when
 * `active` (so multiple feature videos never play at once). Centralised asset
 * paths come from the case-study content; swapping a placeholder for a real
 * file changes nothing in the layout.
 */

interface MediaFrameProps {
  media: MediaRef;
  active?: boolean;
  className?: string;
}

export function MediaFrame({ media, active = true, className }: MediaFrameProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);
  const aspect = media.aspect ?? "16 / 10";

  // Pause whenever the frame leaves the viewport, regardless of `active`.
  useEffect(() => {
    const el = frameRef.current;
    if (!el || media.kind !== "video") return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [media.kind]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (active && inView) {
      if (v.preload !== "auto") v.preload = "auto";
      const p = v.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    } else {
      v.pause();
    }
  }, [active, inView]);

  return (
    <div
      ref={frameRef}
      className={`cs-media${className ? ` ${className}` : ""}`}
      style={{ aspectRatio: aspect }}
    >
      {media.kind === "placeholder" && (
        <div className="cs-media__ph" aria-hidden="true">
          <span className="cs-media__ph-label">{media.label}</span>
          <span className="cs-media__ph-tag">Placeholder · media to be added</span>
        </div>
      )}
      {media.kind === "image" && media.src && (
        <img
          className="cs-media__img"
          src={media.src}
          alt={media.alt ?? media.label ?? ""}
          loading="lazy"
          decoding="async"
        />
      )}
      {media.kind === "video" && media.src && (
        <video
          ref={videoRef}
          className="cs-media__video"
          src={media.src}
          poster={media.poster}
          muted
          loop
          playsInline
          preload="none"
          aria-label={media.label}
        />
      )}
    </div>
  );
}
