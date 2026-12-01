"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { EcosystemArea } from "@/lib/work/case-studies/types";

/**
 * Interactive ecosystem diagram. A central Workspace node connects to each
 * product area; selecting an area emphasises its connection and reveals the
 * reasoning behind it. Keyboard accessible (every node is a button).
 */

const RING = [
  { x: 50, y: 11 },
  { x: 90, y: 38 },
  { x: 74, y: 88 },
  { x: 26, y: 88 },
  { x: 10, y: 38 },
];

export function ProductEcosystem({ areas }: { areas: EcosystemArea[] }) {
  const center = areas[0];
  const ring = areas.slice(1);
  const [active, setActive] = useState(ring[0]?.id ?? center.id);
  const detailRef = useRef<HTMLDivElement>(null);
  const current = areas.find((a) => a.id === active) ?? center;

  useGSAP(
    () => {
      gsap.fromTo(
        detailRef.current,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }
      );
    },
    { dependencies: [active] }
  );

  return (
    <div className="eco">
      <div className="eco__stage" role="group" aria-label="Orbit product areas">
        <svg className="eco__lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {ring.map((a, i) => (
            <line
              key={a.id}
              x1="50"
              y1="50"
              x2={RING[i].x}
              y2={RING[i].y}
              className={`eco__line${active === a.id ? " eco__line--active" : ""}`}
            />
          ))}
        </svg>

        <button
          type="button"
          className={`eco__node eco__node--center${active === center.id ? " eco__node--active" : ""}`}
          style={{ left: "50%", top: "50%" }}
          onClick={() => setActive(center.id)}
          aria-pressed={active === center.id}
        >
          {center.label}
        </button>

        {ring.map((a, i) => (
          <button
            key={a.id}
            type="button"
            className={`eco__node${active === a.id ? " eco__node--active" : ""}`}
            style={{ left: `${RING[i].x}%`, top: `${RING[i].y}%` }}
            onClick={() => setActive(a.id)}
            aria-pressed={active === a.id}
          >
            {a.label}
          </button>
        ))}
      </div>

      <div className="eco__detail" ref={detailRef}>
        <span className="eco__detail-label">{current.label}</span>
        <p className="eco__detail-summary">{current.summary}</p>
        <p className="eco__detail-body">{current.detail}</p>
        {current.ai && (
          <p className="eco__detail-ai">
            <span className="eco__detail-ai-tag">Where AI helps</span>
            {current.ai}
          </p>
        )}
      </div>
    </div>
  );
}
