"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CAPABILITIES, WHATIDO } from "@/lib/capabilities";
import { useMotion } from "@/components/hero/MotionContext";
import { CapabilityViz } from "./CapabilityVisuals";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/**
 * What I Do — an interactive capabilities showcase. Four oversized, full-width
 * typography rows; hovering, focusing or tapping one makes it active and
 * crossfades a functional visual demo + a masked-reveal description into a
 * reserved preview area (no layout shift, never over the headline). Works by
 * hover (desktop), focus (keyboard) and tap (mobile) alike. Uses the existing
 * GSAP + scroll + motion-toggle architecture and the global glass as-is.
 */
export function WhatIDo() {
  const ref = useRef<HTMLElement>(null);
  const descRef = useRef<HTMLDivElement>(null);
  const { motionEnabled, reducedMotion } = useMotion();
  const animate = motionEnabled && !reducedMotion;
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      if (!animate) {
        gsap.set(".wid__reveal", { opacity: 1, y: 0 });
        gsap.set(".wid__statement-inner", { yPercent: 0 });
        return;
      }
      gsap.set(".wid__statement-inner", { yPercent: 112 });
      gsap.set(".wid__reveal", { opacity: 0, y: 22 });
      gsap
        .timeline({ scrollTrigger: { trigger: ref.current, start: "top 72%" } })
        .to(".wid__statement-inner", { yPercent: 0, duration: 0.95, ease: "power4.out" })
        .to(".wid__reveal", { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: "power3.out" }, 0.2);
    },
    { scope: ref, dependencies: [animate] }
  );

  // Masked reveal of the active capability's description on every change.
  useGSAP(
    () => {
      if (!animate) {
        gsap.set(".wid__desc-line", { yPercent: 0 });
        return;
      }
      gsap.fromTo(
        ".wid__desc-line",
        { yPercent: 112 },
        { yPercent: 0, duration: 0.6, ease: "power3.out" }
      );
    },
    { scope: descRef, dependencies: [active, animate] }
  );

  const current = CAPABILITIES[active];

  return (
    <section className="wid" id="capabilities" ref={ref} aria-label="What I do">
      <div className="wid__inner">
        <header className="wid__head">
          <span className="wid__label wid__reveal">
            {WHATIDO.label} <span className="wid__count">({WHATIDO.count})</span>
          </span>
          <h2 className="wid__statement">
            <span className="wid__statement-mask">
              <span className="wid__statement-inner">{WHATIDO.statement}</span>
            </span>
          </h2>
        </header>

        <div className="wid__body">
          <div className="wid__list wid__reveal">
            {CAPABILITIES.map((c, i) => (
              <button
                key={c.title}
                type="button"
                className={`wid__row${active === i ? " is-active" : ""}`}
                aria-label={`${c.title} — ${c.description}`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
              >
                <span className="wid__row-index">{c.index}</span>
                <span className="wid__row-title">{c.title}</span>
                <span className="wid__row-arrow" aria-hidden="true">→</span>
              </button>
            ))}
          </div>

          <div className="wid__preview wid__reveal">
            <div className="wid__preview-stage" aria-hidden="true">
              {CAPABILITIES.map((c, i) => (
                <div className={`wid-viz-wrap${active === i ? " is-active" : ""}`} key={c.title}>
                  <CapabilityViz kind={c.viz} active={active === i} animate={animate} />
                </div>
              ))}
            </div>
            <div className="wid__desc" ref={descRef} aria-live="polite">
              <span className="wid__desc-index">{current.index}</span>
              <p className="wid__desc-mask">
                <span className="wid__desc-line">{current.description}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
