"use client";

import Link from "next/link";
import { MediaFrame } from "./MediaFrame";
import { PROJECTS } from "@/lib/work/projects";
import type { NextProject, MediaRef } from "@/lib/work/case-studies/types";

/**
 * "Next Project" preview shown at the end of a case study. Reuses the next
 * project's real cover media from the centralized project config
 * (`lib/work/projects.ts`) — the cover poster image, or the poster of its cover
 * video — shown in the same 16/10 frame as the homepage so the aspect ratio is
 * preserved without stretching or extra cropping. The whole block (name + arrow
 * + preview) is a single link to that project's case study.
 *
 * Falls back to the neutral placeholder only if the next case study isn't
 * available yet or no media exists for it.
 */
export function NextProjectPreview({ next, total }: { next: NextProject; total: string }) {
  const project = PROJECTS.find((p) => p.slug === next.slug);
  const asset = project?.media[0];
  const previewSrc = asset ? asset.poster ?? (asset.kind === "image" ? asset.src : undefined) : undefined;
  const linked = next.available && Boolean(previewSrc);

  const media: MediaRef = linked
    ? {
        kind: "image",
        src: previewSrc,
        alt: `${next.name} — case study cover`,
        aspect: "16 / 10",
      }
    : { kind: "placeholder", label: next.name, aspect: "16 / 10" };

  const header = (
    <span className="cs-end__next">
      <span className={`cs-end__name${linked ? "" : " cs-end__name--soon"}`}>{next.name}</span>
      <span className="cs-end__arrow" aria-hidden="true">→</span>
      {!linked && <span className="cs-end__soon-tag">Case study in progress</span>}
    </span>
  );

  return (
    <>
      <div className="cs-end__meta cs-reveal">
        <span className="cs-end__eyebrow">
          Next Project — {next.number} / {total}
        </span>
      </div>

      {linked ? (
        <Link
          href={`/work/${next.slug}`}
          className="cs-end__link cs-reveal"
          aria-label={`Next project: ${next.name}`}
        >
          {header}
          <MediaFrame media={media} className="cs-end__media" />
        </Link>
      ) : (
        <div className="cs-reveal">
          {header}
          <MediaFrame media={media} className="cs-end__media" />
        </div>
      )}
    </>
  );
}
