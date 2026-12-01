"use client";

import { useState } from "react";
import type { LedgerArchNode, LedgerArchEdge } from "@/lib/work/case-studies/ledger";

/**
 * Interactive architecture diagram for Ledger — how the mobile app and its
 * supporting systems communicate. The Expo app talks only to a repository,
 * which fans out to a local DemoStore, deterministic analytics, and Supabase;
 * receipt scans take a separate path through an Edge Function to Anthropic.
 * Selecting a node highlights its connections and reveals the detail. A
 * positioned map on desktop, a stacked list on mobile — one shared selection.
 */

// Node coordinates in the SVG's 100 x 60 space (also used as % positions).
const POS: Record<string, { x: number; y: number }> = {
  app: { x: 50, y: 8 },
  repo: { x: 38, y: 30 },
  analytics: { x: 79, y: 20 },
  demo: { x: 15, y: 52 },
  supabase: { x: 50, y: 54 },
  edge: { x: 84, y: 46 },
};

export function LedgerArchitecture({
  nodes,
  edges,
}: {
  nodes: LedgerArchNode[];
  edges: LedgerArchEdge[];
}) {
  const [selected, setSelected] = useState("repo");
  const current = nodes.find((n) => n.id === selected);
  const touches = (e: LedgerArchEdge) => e.from === selected || e.to === selected;

  const NodeButton = ({ n, positioned }: { n: LedgerArchNode; positioned?: boolean }) => (
    <button
      type="button"
      className={`lg-arch__node lg-arch__node--${n.kind}${selected === n.id ? " lg-arch__node--active" : ""}`}
      style={positioned ? { left: `${POS[n.id].x}%`, top: `${(POS[n.id].y / 60) * 100}%` } : undefined}
      onClick={() => setSelected(n.id)}
      aria-pressed={selected === n.id}
    >
      {n.label}
    </button>
  );

  return (
    <div className="lg-arch">
      {/* desktop: positioned map */}
      <div className="lg-arch__map" aria-hidden="true">
        <svg className="lg-arch__lines" viewBox="0 0 100 60" preserveAspectRatio="none">
          {edges.map((e, i) => {
            const a = POS[e.from];
            const b = POS[e.to];
            if (!a || !b) return null;
            return (
              <line
                key={i}
                className={`lg-arch__line${touches(e) ? " lg-arch__line--active" : ""}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
        </svg>
        {nodes.map((n) => (
          <NodeButton n={n} positioned key={n.id} />
        ))}
      </div>

      {/* mobile: stacked list */}
      <div className="lg-arch__stack">
        {nodes.map((n) => (
          <NodeButton n={n} key={n.id} />
        ))}
      </div>

      {current && (
        <div className="lg-arch__detail" aria-live="polite">
          <span className="lg-arch__detail-label">{current.label}</span>
          <p className="lg-arch__detail-body">{current.detail}</p>
        </div>
      )}
    </div>
  );
}
