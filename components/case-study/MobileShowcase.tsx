"use client";

import { useEffect, useRef, useState } from "react";
import type { FeatureChapter } from "@/lib/work/case-studies/ledger";
import { MobileFrame } from "./MobileFrame";

/**
 * Ledger's signature interaction: an Apple-style anchored product showcase.
 *
 * On desktop a single portrait phone is pinned (position: sticky) while the
 * feature chapters scroll past it; the screen crossfades to the active feature,
 * the copy and a progress rail update in sync. Active state comes from an
 * IntersectionObserver band at the viewport centre — so forward and reverse
 * scrolling both work, and the page never hijacks the wheel. On mobile (and for
 * reduced motion) the sticky stage is hidden and each chapter carries its own
 * inline phone, so the story reads as a simple stack.
 */

export function MobileShowcase({ features }: { features: FeatureChapter[] }) {
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const blockRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) {
          const i = Number((vis[0].target as HTMLElement).dataset.i);
          if (i !== activeRef.current) {
            activeRef.current = i;
            setActive(i);
          }
        }
      },
      { rootMargin: "-48% 0px -48% 0px", threshold: 0 }
    );
    blockRefs.current.forEach((b) => b && io.observe(b));
    return () => io.disconnect();
  }, []);

  return (
    <div className="lg-showcase">
      {/* anchored phone (desktop) */}
      <div className="lg-showcase__stage" aria-hidden="true">
        <div className="lg-stage__screens">
          {features.map((f, i) => (
            <div
              className={`lg-screen${active === i ? " lg-screen--active" : ""}`}
              key={f.id}
            >
              <MobileFrame media={f.screen} active={active === i} decorative />
            </div>
          ))}
        </div>
        <ol className="lg-progress">
          {features.map((f, i) => (
            <li
              className={`lg-progress__step${active === i ? " lg-progress__step--active" : ""}`}
              key={f.id}
            >
              <span className="lg-progress__index">{f.index}</span>
              <span className="lg-progress__dot" />
            </li>
          ))}
        </ol>
      </div>

      {/* scrolling feature chapters */}
      <div className="lg-showcase__features">
        {features.map((f, i) => (
          <article
            className={`lg-feature${active === i ? " lg-feature--active" : ""}`}
            key={f.id}
            data-i={i}
            ref={(el) => {
              blockRefs.current[i] = el;
            }}
          >
            <div className="lg-feature__text">
              <span className="lg-feature__index">
                {f.index} / {String(features.length).padStart(2, "0")}
              </span>
              <span className="lg-feature__name">{f.name}</span>
              <h3 className="lg-feature__title">{f.title}</h3>
              <p className="lg-feature__blurb">{f.blurb}</p>
              <ul className="lg-feature__highlights">
                {f.highlights.map((h) => (
                  <li className="lg-feature__highlight" key={h}>
                    {h}
                  </li>
                ))}
              </ul>
            </div>
            {/* inline phone — shown on mobile only (sticky stage hidden there) */}
            <div className="lg-feature__phone">
              <MobileFrame media={f.screen} active={active === i} />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
