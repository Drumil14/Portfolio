"use client";

import { useEffect, useRef } from "react";
import type { Project } from "@/lib/work/projects";

/**
 * Renders a project's primary media inside a fixed 16:10 frame.
 *
 * - No real asset yet → an understated placeholder (project number + name on a
 *   neutral ground). No fabricated UI.
 * - Image → lazy-loaded <img>.
 * - Video (mp4/webm) → muted, playsInline, loops; plays ONLY while `active`
 *   (others are paused so all projects never play at once), preload="none" so
 *   inactive videos don't fetch until needed.
 *
 * Swap placeholders for real assets purely via lib/work/projects.ts.
 */

interface ProjectMediaProps {
  project: Project;
  active: boolean;
}

export function ProjectMedia({ project, active }: ProjectMediaProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const asset = project.media[0];

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (active) {
      // Lazy-load on activation, then play.
      if (v.preload !== "auto") v.preload = "auto";
      const p = v.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    } else {
      v.pause();
    }
  }, [active]);

  return (
    <div
      className="work-media"
      data-slug={project.slug}
      aria-label={`${project.name} — project visual`}
    >
      {!asset && (
        <div className="work-media__placeholder" aria-hidden="true">
          <span className="work-media__ph-number">{project.number}</span>
          <span className="work-media__ph-name">{project.name}</span>
        </div>
      )}

      {asset?.kind === "image" && (
        <img
          className="work-media__img"
          src={asset.src}
          alt={asset.alt ?? `${project.name} project visual`}
          loading="lazy"
          decoding="async"
        />
      )}

      {asset?.kind === "video" && (
        <video
          ref={videoRef}
          className="work-media__video"
          src={asset.src}
          poster={asset.poster}
          muted
          loop
          playsInline
          preload="none"
          aria-label={`${project.name} project video`}
        />
      )}
    </div>
  );
}
