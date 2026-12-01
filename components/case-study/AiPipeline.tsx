"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { PipeNode } from "@/lib/work/case-studies/applyflow";
import { useMotion } from "@/components/hero/MotionContext";

/**
 * ApplyFlow's AI analysis pipeline, drawn from the actual implementation:
 * a deterministic matcher that always runs, a rate-limited branch to Claude,
 * Zod-validated structured output, and a fail-closed path that keeps the
 * product working when the model isn't available. Nodes are selectable.
 */

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

export function AiPipeline({ nodes, caption }: { nodes: PipeNode[]; caption: string }) {
  const { motionEnabled, reducedMotion } = useMotion();
  const animate = motionEnabled && !reducedMotion;
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState("match");
  const byId = (id: string) => nodes.find((n) => n.id === id);
  const current = nodes.find((n) => n.id === active);

  useGSAP(
    () => {
      if (!animate) {
        gsap.set(".aip__node, .aip__conn, .aip__label", { opacity: 1, y: 0 });
        return;
      }
      gsap.set(".aip__node", { opacity: 0, y: 14 });
      gsap.set([".aip__conn", ".aip__label"], { opacity: 0 });
      gsap
        .timeline({ scrollTrigger: { trigger: ref.current, start: "top 72%" } })
        .to(".aip__node", { opacity: 1, y: 0, duration: 0.5, stagger: 0.07, ease: "power3.out" })
        .to([".aip__conn", ".aip__label"], { opacity: 1, duration: 0.4, stagger: 0.03 }, 0.2);
    },
    { scope: ref, dependencies: [animate] }
  );

  const Node = ({ id }: { id: string }) => {
    const n = byId(id);
    if (!n) return null;
    return (
      <button
        type="button"
        className={`aip__node aip__node--${n.kind}${active === id ? " aip__node--active" : ""}`}
        onClick={() => n.detail && setActive(id)}
        aria-pressed={active === id}
        disabled={!n.detail}
      >
        {n.label}
      </button>
    );
  };

  return (
    <div className="aip" ref={ref}>
      <div className="aip__flow">
        <Node id="input" />
        <span className="aip__conn" aria-hidden="true" />
        <Node id="match" />
        <span className="aip__conn" aria-hidden="true" />
        <Node id="limit" />
        <span className="aip__conn aip__conn--split" aria-hidden="true" />

        <div className="aip__branch">
          <div className="aip__path">
            <span className="aip__label aip__label--ok">Allowed</span>
            <Node id="ai" />
            <span className="aip__conn" aria-hidden="true" />
            <Node id="validate" />
          </div>
          <div className="aip__path">
            <span className="aip__label aip__label--muted">Over limit / Redis down</span>
            <Node id="skip" />
          </div>
        </div>

        <span className="aip__conn aip__conn--merge" aria-hidden="true" />
        <Node id="ui" />
      </div>

      {current && (
        <div className="aip__detail" aria-live="polite">
          <span className="aip__detail-label">{current.label}</span>
          <p className="aip__detail-body">{current.detail}</p>
        </div>
      )}
      <p className="aip__caption">{caption}</p>
    </div>
  );
}
