"use client";

import { useEffect, useRef } from "react";
import type { MediaRef } from "@/lib/work/case-studies/types";

/**
 * A reusable, straight-on portrait phone frame for the Ledger case study.
 * Minimal and sophisticated — a thin near-black bezel with a restrained
 * status notch, never a photorealistic device render. The screen area holds a
 * neutral placeholder now and swaps to a real screenshot / screen-recording
 * (mp4 or webm, with a poster) later, changing nothing in the layout. Videos
 * play only when `active`, so stacked screens never play at once.
 */

interface MobileFrameProps {
  media: MediaRef;
  active?: boolean;
  className?: string;
  /** Hidden from AT when it is a decorative duplicate in a crossfade stack. */
  decorative?: boolean;
}

export function MobileFrame({ media, active = true, className, decorative }: MobileFrameProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (active) {
      if (v.preload !== "auto") v.preload = "auto";
      const p = v.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    } else {
      v.pause();
    }
  }, [active]);

  return (
    <div
      className={`lg-phone${className ? ` ${className}` : ""}`}
      aria-hidden={decorative || undefined}
    >
      <div className="lg-phone__notch" aria-hidden="true" />
      <div className="lg-phone__screen">
        {media.kind === "placeholder" && (
          <div className="lg-phone__ph" aria-hidden="true">
            <span className="lg-phone__ph-label">{media.label}</span>
            <span className="lg-phone__ph-tag">Mobile screen · media to be added</span>
          </div>
        )}
        {media.kind === "image" && media.src && (
          <img
            className="lg-phone__media"
            src={media.src}
            alt={media.alt ?? media.label ?? ""}
            loading="lazy"
            decoding="async"
          />
        )}
        {media.kind === "video" && media.src && (
          <video
            ref={videoRef}
            className="lg-phone__media"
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
    </div>
  );
}
