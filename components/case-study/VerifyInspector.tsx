"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { VerifyMode } from "@/lib/work/case-studies/forgeui";
import { useMotion } from "@/components/hero/MotionContext";

/**
 * ForgeUI's verification engine as a small instrument panel. Toggle between a
 * compliant build and a drifted one to watch the deterministic checks surface
 * violations — each flagged with the nearest token on the scale. A second,
 * distinct interaction from the Transform Bench, so the laboratory reads as a
 * set of instruments rather than one repeated widget.
 */

export function VerifyInspector({ modes, budgetNote }: { modes: VerifyMode[]; budgetNote: string }) {
  const { motionEnabled, reducedMotion } = useMotion();
  const animate = motionEnabled && !reducedMotion;
  const [modeId, setModeId] = useState(modes[0]?.id);
  const mode = modes.find((m) => m.id === modeId) ?? modes[0];
  const listRef = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      if (!animate) return;
      gsap.fromTo(
        ".fg-vf__check",
        { opacity: 0, x: -8 },
        { opacity: 1, x: 0, duration: 0.3, stagger: 0.05, ease: "power2.out" }
      );
    },
    { dependencies: [modeId], scope: listRef }
  );

  return (
    <div className="fg-vf">
      <div className="fg-vf__controls" role="tablist" aria-label="Build to verify">
        {modes.map((m) => (
          <button
            type="button"
            role="tab"
            aria-selected={modeId === m.id}
            key={m.id}
            className={`fg-vf__tab${modeId === m.id ? " fg-vf__tab--active" : ""}`}
            onClick={() => setModeId(m.id)}
          >
            {m.label}
          </button>
        ))}
        <span
          className={`fg-vf__verdict${mode.violations === 0 ? " fg-vf__verdict--ok" : " fg-vf__verdict--bad"}`}
        >
          {mode.violations === 0
            ? "0 violations · within budget"
            : `${mode.violations} violations · budget exceeded`}
        </span>
      </div>

      <ul className="fg-vf__checks" ref={listRef}>
        {mode.checks.map((c) => (
          <li className={`fg-vf__check fg-vf__check--${c.status}`} key={c.id}>
            <span className="fg-vf__check-label">{c.label}</span>
            <span className="fg-vf__check-rendered">{c.rendered}</span>
            <span className="fg-vf__check-sep" aria-hidden="true">
              vs
            </span>
            <span className="fg-vf__check-nearest">{c.nearest}</span>
            <span className="fg-vf__check-delta">{c.delta}</span>
            <span className="fg-vf__check-mark" aria-hidden="true">
              {c.status === "pass" ? "✓" : "✕"}
            </span>
          </li>
        ))}
      </ul>

      <p className="fg-vf__caption">{mode.caption}</p>
      <p className="fg-vf__budget">{budgetNote}</p>
    </div>
  );
}
