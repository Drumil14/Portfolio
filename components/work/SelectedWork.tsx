"use client";

import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROJECTS, WORK_INTRO } from "@/lib/work/projects";
import { useMotion } from "@/components/hero/MotionContext";
import { ProjectMedia } from "./ProjectMedia";
import { ProjectInfo } from "./ProjectInfo";

/**
 * Selected Work — an interactive digital exhibition.
 *
 * Desktop + motion on: the left info panel is sticky; the right reel of large
 * visuals scrolls continuously; the project whose visual is centred is "active";
 * the left info swaps with masked/stagger transitions; neighbours peek and fade.
 *
 * Reduced motion / mobile: a static, sequential layout (info + its media),
 * natural vertical scroll — independently composed, not a squeezed desktop.
 */

export function SelectedWork() {
  const { ready, motionEnabled, reducedMotion } = useMotion();
  const [isWide, setIsWide] = useState(false);
  const [active, setActive] = useState(0);

  const sectionRef = useRef<HTMLElement>(null);
  const splitRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const activeRef = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (pointer: fine)");
    const sync = () => setIsWide(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const interactive = ready && motionEnabled && !reducedMotion && isWide;

  useGSAP(
    () => {
      if (!interactive || !splitRef.current) return;

      const vpCenter = () => window.innerHeight / 2;

      const update = () => {
        const center = vpCenter();
        let best = activeRef.current;
        let bestDist = Infinity;

        slideRefs.current.forEach((el, i) => {
          if (!el) return;
          const r = el.getBoundingClientRect();
          const c = r.top + r.height / 2;
          const d = Math.abs(c - center);
          // continuous fade: centred ~1, far ~0.3 (neighbours stay partly visible)
          const t = Math.min(d / (window.innerHeight * 0.72), 1);
          el.style.opacity = String(1 - t * 0.68);
          if (d < bestDist) {
            bestDist = d;
            best = i;
          }
        });

        // hysteresis: only switch once the new visual is clearly more central,
        // so micro-scrolling at a threshold can't flicker the panel.
        if (best !== activeRef.current) {
          const curEl = slideRefs.current[activeRef.current];
          const curDist = curEl
            ? Math.abs(
                curEl.getBoundingClientRect().top +
                  curEl.getBoundingClientRect().height / 2 -
                  center
              )
            : Infinity;
          if (bestDist < curDist - 48) {
            activeRef.current = best;
            setActive(best);
          }
        }
      };

      const st = ScrollTrigger.create({
        trigger: splitRef.current,
        start: "top bottom",
        end: "bottom top",
        onUpdate: update,
        onRefresh: update,
      });
      update();

      return () => st.kill();
    },
    { dependencies: [interactive], scope: sectionRef }
  );

  return (
    <section className="work" ref={sectionRef} id="work" aria-label="Selected work">
      <div className="work__intro">
        <div className="work__intro-head">
          <span className="work__eyebrow">{WORK_INTRO.label}</span>
          <span className="work__count" aria-hidden="true">
            ({WORK_INTRO.count})
          </span>
        </div>
        <p className="work__statement">{WORK_INTRO.statement}</p>
      </div>

      {interactive ? (
        <div className="work__split" ref={splitRef}>
          <div className="work__panel">
            <div className="work__panel-inner">
              <ProjectInfo project={PROJECTS[active]} total={PROJECTS.length} animate />
            </div>
          </div>
          <div className="work__reel" aria-hidden="true">
            {PROJECTS.map((p, i) => (
              <div
                className="work__slide"
                key={p.slug}
                ref={(el) => {
                  slideRefs.current[i] = el;
                }}
              >
                <ProjectMedia project={p} active={active === i} />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="work__static">
          {PROJECTS.map((p) => (
            <article className="work__static-item" key={p.slug}>
              <ProjectInfo project={p} total={PROJECTS.length} />
              <ProjectMedia project={p} active={!reducedMotion} />
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
