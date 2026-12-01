"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotion } from "@/components/hero/MotionContext";

/**
 * Functional SVG diagram: scattered sources of work (chat, tasks, docs…)
 * converging into one workspace. Lines draw and nodes settle as the section
 * enters; under reduced motion / motion off it renders in its resolved state.
 */

interface ProblemDiagramProps {
  fragments: { id: string; label: string }[];
  unifiedLabel: string;
}

export function ProblemDiagram({ fragments, unifiedLabel }: ProblemDiagramProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { motionEnabled, reducedMotion } = useMotion();
  const animate = motionEnabled && !reducedMotion;

  const W = 920;
  const H = 520;
  const cx = W * 0.72;
  const cy = H * 0.5;

  // scatter the sources down the left
  const left = fragments.map((f, i) => {
    const n = fragments.length;
    const y = H * (0.16 + (0.68 * i) / Math.max(1, n - 1));
    return { ...f, x: W * 0.04, y };
  });

  useGSAP(
    () => {
      if (!animate) {
        gsap.set(".pd-path", { strokeDashoffset: 0, opacity: 0.5 });
        gsap.set([".pd-node", ".pd-core"], { opacity: 1, scale: 1 });
        return;
      }
      gsap.set(".pd-path", { strokeDasharray: 600, strokeDashoffset: 600, opacity: 0 });
      gsap.set(".pd-node", { opacity: 0, x: -14 });
      gsap.set(".pd-core", { opacity: 0, scale: 0.82 });

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: { trigger: ref.current, start: "top 72%" },
      });
      tl.to(".pd-node", { opacity: 1, x: 0, duration: 0.6, stagger: 0.09 }, 0)
        .to(".pd-path", { opacity: 0.5, strokeDashoffset: 0, duration: 0.9, stagger: 0.08 }, 0.2)
        .to(".pd-core", { opacity: 1, scale: 1, duration: 0.7, ease: "power4.out" }, 0.5);
    },
    { scope: ref, dependencies: [animate] }
  );

  return (
    <div className="pd" ref={ref}>
      <svg
        className="pd__svg"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Fragmented sources of work converging into one workspace"
      >
        {left.map((f) => (
          <path
            key={f.id}
            className="pd-path"
            d={`M ${f.x + 196} ${f.y} C ${(f.x + cx) / 2 + 90} ${f.y}, ${(f.x + cx) / 2 + 90} ${cy}, ${cx - 70} ${cy}`}
            fill="none"
            stroke="var(--ink)"
            strokeWidth="1"
          />
        ))}

        {left.map((f) => (
          <g key={f.id} className="pd-node" transform={`translate(${f.x} ${f.y})`}>
            <rect x="0" y="-17" width="196" height="34" rx="2" className="pd-node__box" />
            <text x="16" y="5" textAnchor="start" className="pd-node__text">
              {f.label}
            </text>
          </g>
        ))}

        <g className="pd-core" transform={`translate(${cx} ${cy})`}>
          <circle r="70" className="pd-core__disc" />
          <text x="0" y="-2" textAnchor="middle" className="pd-core__text">
            {unifiedLabel.split(" ")[0]}
          </text>
          <text x="0" y="18" textAnchor="middle" className="pd-core__text">
            {unifiedLabel.split(" ").slice(1).join(" ")}
          </text>
        </g>
      </svg>
    </div>
  );
}

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}
