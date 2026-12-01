"use client";

import { useEffect, useRef, useState } from "react";
import type { JourneyStage } from "@/lib/work/case-studies/applyflow";
import { MediaFrame } from "./MediaFrame";

/**
 * ApplyFlow's signature interaction: a scroll-driven workflow journey.
 *
 * A sticky horizontal pipeline sits at the top and fills as the visitor scrolls
 * through the stage panels below — an application visibly moving from a pasted
 * description to a tracked record. Distinct from Orbit's editorial chapters and
 * from Selected Work's reel. Active stage is tracked with an Intersection
 * Observer, so it works whether or not motion is enabled.
 */

export function WorkflowJourney({ stages }: { stages: JourneyStage[] }) {
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const panelRefs = useRef<(HTMLElement | null)[]>([]);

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
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );
    panelRefs.current.forEach((p) => p && io.observe(p));
    return () => io.disconnect();
  }, []);

  const fill = stages.length > 1 ? active / (stages.length - 1) : 0;

  return (
    <div className="wj">
      <div className="wj__flow">
        <div className="wj__track" aria-hidden="true">
          <span className="wj__fill" style={{ transform: `scaleX(${fill})` }} />
        </div>
        <ol className="wj__steps">
          {stages.map((s, i) => (
            <li
              key={s.id}
              className={`wj__step${active === i ? " wj__step--active" : ""}${
                i < active ? " wj__step--done" : ""
              }`}
            >
              <span className="wj__dot" aria-hidden="true" />
              <span className="wj__step-index">{s.index}</span>
              <span className="wj__step-name">{s.name}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="wj__panels">
        {stages.map((s, i) => (
          <article
            className={`wj__panel${active === i ? " wj__panel--active" : ""}`}
            key={s.id}
            data-i={i}
            ref={(el) => {
              panelRefs.current[i] = el;
            }}
          >
            <div className="wj__panel-text">
              <span className="wj__panel-index">
                {s.index} / {String(stages.length).padStart(2, "0")}
              </span>
              <h3 className="wj__panel-name">{s.name}</h3>
              <p className="wj__panel-oneliner">{s.oneLiner}</p>
              <p className="wj__panel-body">{s.body}</p>
              {s.chips && (
                <div className="wj__chips">
                  {s.chips.map((c) => (
                    <div className="wj__chip-group" key={c.label}>
                      <span className="wj__chip-label">{c.label}</span>
                      <div className="wj__chip-row">
                        {c.items.map((it) => (
                          <span className="wj__chip" key={it}>
                            {it}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="wj__panel-visual">
              <MediaFrame media={s.media} active={active === i} />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
