"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { VizKind } from "@/lib/capabilities";

/**
 * Four lightweight, functional visual demonstrations for the What-I-Do section,
 * built in HTML/CSS/SVG + GSAP (never screenshots). Each plays its small loop
 * only while it is the active capability and motion is enabled; otherwise it
 * rests in a readable static pose. All stay within the ink / copper / ivory
 * design system — no vibrant colour.
 */

const INK = "#151515";
const COPPER = "#b78260";

/* 01 — Design Engineering: a component transforming between design states. */
function DesignViz({ active, animate }: { active: boolean; animate: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const card = ref.current!.querySelector(".dv__card");
      const btn = ref.current!.querySelector(".dv__btn");
      const bar = ref.current!.querySelector(".dv__bar");
      if (!active || !animate) {
        gsap.set(card, { borderRadius: 12 });
        gsap.set(btn, { backgroundColor: INK, width: "48%" });
        gsap.set(bar, { width: "58%" });
        return;
      }
      gsap
        .timeline({ repeat: -1, yoyo: true, defaults: { duration: 1.2, ease: "power2.inOut" } })
        .to(card, { borderRadius: 24 }, 0)
        .to(btn, { backgroundColor: COPPER, width: "66%" }, 0)
        .to(bar, { width: "34%" }, 0);
    },
    { scope: ref, dependencies: [active, animate] }
  );
  return (
    <div className="viz dv" ref={ref}>
      <div className="dv__card">
        <span className="dv__bar" />
        <span className="dv__line dv__line--1" />
        <span className="dv__line dv__line--2" />
        <span className="dv__btn" />
      </div>
      <span className="viz__tag">Component states</span>
    </div>
  );
}

/* 02 — Frontend: an interface reflowing between viewport sizes. */
function FrontendViz({ active, animate }: { active: boolean; animate: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const frame = ref.current!.querySelector(".fv__frame");
      if (!active || !animate) {
        gsap.set(frame, { width: "100%" });
        return;
      }
      gsap
        .timeline({ repeat: -1, yoyo: true, defaults: { duration: 1.7, ease: "power2.inOut" } })
        .to(frame, { width: "50%" }, 0.5);
    },
    { scope: ref, dependencies: [active, animate] }
  );
  return (
    <div className="viz fv" ref={ref}>
      <div className="fv__stage">
        <div className="fv__frame">
          <div className="fv__bar">
            <i /><i /><i />
          </div>
          <div className="fv__screen">
            <span className="fv__block fv__block--wide" />
            <span className="fv__block" />
            <span className="fv__block" />
            <span className="fv__block fv__block--wide" />
          </div>
        </div>
      </div>
      <span className="viz__tag">Responsive layout</span>
    </div>
  );
}

/* 03 — Full-Stack: data flowing between interface, API and database. */
function FullStackViz({ active, animate }: { active: boolean; animate: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const pulse = ref.current!.querySelector(".fs__pulse");
      if (!active || !animate) {
        gsap.set(pulse, { opacity: 0 });
        return;
      }
      gsap
        .timeline({ repeat: -1, defaults: { ease: "none" } })
        .set(pulse, { top: "6%", opacity: 0 })
        .to(pulse, { opacity: 1, duration: 0.18 })
        .to(pulse, { top: "94%", duration: 1.5, ease: "power1.inOut" })
        .to(pulse, { opacity: 0, duration: 0.18 })
        .to({}, { duration: 0.45 });
    },
    { scope: ref, dependencies: [active, animate] }
  );
  const nodes: [string, string][] = [
    ["UI", "Interface"],
    ["API", "Logic"],
    ["DB", "Database"],
  ];
  return (
    <div className="viz fs" ref={ref}>
      <div className="fs__diagram">
        <span className="fs__rail" aria-hidden="true">
          <span className="fs__pulse" />
        </span>
        <div className="fs__nodes">
          {nodes.map(([k, label]) => (
            <div className="fs__node" key={k}>
              <span className="fs__node-k">{k}</span>
              <span className="fs__node-l">{label}</span>
            </div>
          ))}
        </div>
      </div>
      <span className="viz__tag">Interface · API · Database</span>
    </div>
  );
}

/* 04 — AI: input -> processing -> structured output (clearly simulated). */
function AiViz({ active, animate }: { active: boolean; animate: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const dots = ref.current!.querySelectorAll(".ai__dot");
      const lines = ref.current!.querySelectorAll(".ai__out-line");
      if (!active || !animate) {
        gsap.set(lines, { opacity: 1, y: 0 });
        gsap.set(dots, { opacity: 0.35 });
        return;
      }
      gsap
        .timeline({ repeat: -1, repeatDelay: 0.9 })
        .set(lines, { opacity: 0, y: 7 })
        .set(dots, { opacity: 0.3 })
        .to(dots, { opacity: 1, duration: 0.26, stagger: 0.14, yoyo: true, repeat: 3 })
        .to(lines, { opacity: 1, y: 0, duration: 0.4, stagger: 0.12, ease: "power2.out" }, ">-0.15")
        .to({}, { duration: 1.3 });
    },
    { scope: ref, dependencies: [active, animate] }
  );
  const out = ['{ "topic": "checkout",', '  "priority": "high",', '  "sentiment": "negative" }'];
  return (
    <div className="viz ai" ref={ref}>
      <div className="ai__panel">
        <div className="ai__row">
          <span className="ai__k">in</span>
          <span className="ai__chip">&ldquo;The checkout kept failing.&rdquo;</span>
        </div>
        <div className="ai__row">
          <span className="ai__k">run</span>
          <span className="ai__dots" aria-hidden="true">
            <i className="ai__dot" /><i className="ai__dot" /><i className="ai__dot" />
          </span>
        </div>
        <div className="ai__out">
          {out.map((line) => (
            <span className="ai__out-line" key={line}>{line}</span>
          ))}
        </div>
      </div>
      <span className="viz__tag">Simulated output</span>
    </div>
  );
}

export function CapabilityViz({
  kind,
  active,
  animate,
}: {
  kind: VizKind;
  active: boolean;
  animate: boolean;
}) {
  switch (kind) {
    case "design":
      return <DesignViz active={active} animate={animate} />;
    case "frontend":
      return <FrontendViz active={active} animate={animate} />;
    case "fullstack":
      return <FullStackViz active={active} animate={animate} />;
    case "ai":
      return <AiViz active={active} animate={animate} />;
  }
}
