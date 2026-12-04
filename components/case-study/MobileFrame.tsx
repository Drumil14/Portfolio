"use client";

import { useEffect, useId, useRef } from "react";
import type { MediaRef } from "@/lib/work/case-studies/types";

/**
 * Reusable portrait phone for the Ledger case study. The hardware is a
 * high-quality SVG device frame (dark-titanium rail with edge highlights, a
 * Dynamic Island with camera lens, and subtle side buttons) rendered over a
 * transparent screen window — so the real screenshot / recording sits flush in
 * the display with the correct safe-area insets, never stretched, cropped or
 * covered. Videos play only when `active`, so stacked screens never play at
 * once. The frame is tuned once here and used everywhere (opening + showcase).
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
  const raw = useId().replace(/[:]/g, "");
  const rail = `rail-${raw}`;
  const railTop = `railtop-${raw}`;
  const btn = `btn-${raw}`;
  const lens = `lens-${raw}`;
  const mask = `mask-${raw}`;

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
    <div className={`lg-phone${className ? ` ${className}` : ""}`} aria-hidden={decorative || undefined}>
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

      <svg
        className="lg-phone__frame"
        viewBox="0 0 1068 2393"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          {/* titanium rail — bright rounded edges fading to a dark core */}
          <linearGradient id={rail} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#54545c" />
            <stop offset="0.04" stopColor="#333339" />
            <stop offset="0.12" stopColor="#232329" />
            <stop offset="0.5" stopColor="#191920" />
            <stop offset="0.88" stopColor="#232329" />
            <stop offset="0.96" stopColor="#333339" />
            <stop offset="1" stopColor="#54545c" />
          </linearGradient>
          {/* a soft top sheen laid over the rail */}
          <linearGradient id={railTop} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="rgba(255,255,255,0.22)" />
            <stop offset="0.05" stopColor="rgba(255,255,255,0)" />
            <stop offset="0.95" stopColor="rgba(255,255,255,0)" />
            <stop offset="1" stopColor="rgba(255,255,255,0.12)" />
          </linearGradient>
          <linearGradient id={btn} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#43434a" />
            <stop offset="0.5" stopColor="#141418" />
            <stop offset="1" stopColor="#43434a" />
          </linearGradient>
          <radialGradient id={lens} cx="0.42" cy="0.4" r="0.62">
            <stop offset="0" stopColor="#38435f" />
            <stop offset="0.55" stopColor="#0b1018" />
            <stop offset="1" stopColor="#05060a" />
          </radialGradient>
          {/* reveal the rail everywhere except the screen+bezel window */}
          <mask id={mask}>
            <rect x="0" y="0" width="1068" height="2393" rx="164" ry="164" fill="#fff" />
            <rect x="26" y="26" width="1016" height="2341" rx="140" ry="140" fill="#000" />
          </mask>
        </defs>

        {/* subtle physical side buttons, integrated into the rail edges */}
        <g>
          <rect x="-1" y="432" width="9" height="92" rx="4.5" fill={`url(#${btn})`} />
          <rect x="-1" y="600" width="9" height="150" rx="4.5" fill={`url(#${btn})`} />
          <rect x="-1" y="776" width="9" height="150" rx="4.5" fill={`url(#${btn})`} />
          <rect x="1060" y="648" width="9" height="250" rx="4.5" fill={`url(#${btn})`} />
        </g>

        {/* metal rail ring + top sheen */}
        <rect x="0" y="0" width="1068" height="2393" rx="164" ry="164" fill={`url(#${rail})`} mask={`url(#${mask})`} />
        <rect x="0" y="0" width="1068" height="2393" rx="164" ry="164" fill={`url(#${railTop})`} mask={`url(#${mask})`} />
        {/* inner chamfer highlight where the rail meets the glass */}
        <rect x="27.5" y="27.5" width="1013" height="2338" rx="138" ry="138" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" />
        {/* crisp outer edge */}
        <rect x="0.75" y="0.75" width="1066.5" height="2391.5" rx="163" ry="163" fill="none" stroke="rgba(0,0,0,0.55)" strokeWidth="1.5" />

        {/* Dynamic Island + camera lens */}
        <rect x="414" y="80" width="240" height="66" rx="33" fill="#050506" />
        <circle cx="611" cy="113" r="13.5" fill={`url(#${lens})`} />
        <circle cx="615.5" cy="108.5" r="3.4" fill="rgba(135,165,220,0.55)" />
      </svg>
    </div>
  );
}
