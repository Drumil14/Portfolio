"use client";

import { useLayoutEffect, useRef, useState, useCallback } from "react";
import type { ArchNode, ArchEdge } from "@/lib/work/case-studies/types";

/**
 * Interactive architecture diagram. Nodes are laid out in tiers (client → data)
 * and connected with measured SVG links. Selecting a node reveals its
 * responsibility and highlights its connections. A node can be flagged
 * `unconfirmed` to mark details awaiting source confirmation rather than
 * fabricating them.
 */

interface Props {
  nodes: ArchNode[];
  edges: ArchEdge[];
  note: string;
}

export function ArchitectureDiagram({ nodes, edges, note }: Props) {
  const [active, setActive] = useState(nodes[0]?.id);
  const [lines, setLines] = useState<{ edge: ArchEdge; x1: number; y1: number; x2: number; y2: number }[]>([]);
  const wrapRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const tiers = Array.from(new Set(nodes.map((n) => n.tier))).sort((a, b) => a - b);
  const current = nodes.find((n) => n.id === active);

  const measure = useCallback(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const wr = wrap.getBoundingClientRect();
    const next = edges.map((edge) => {
      const a = nodeRefs.current[edge.from]?.getBoundingClientRect();
      const b = nodeRefs.current[edge.to]?.getBoundingClientRect();
      const fallback = { x1: 0, y1: 0, x2: 0, y2: 0 };
      if (!a || !b) return { edge, ...fallback };
      return {
        edge,
        x1: a.left + a.width / 2 - wr.left,
        y1: a.top + a.height / 2 - wr.top,
        x2: b.left + b.width / 2 - wr.left,
        y2: b.top + b.height / 2 - wr.top,
      };
    });
    setLines(next);
  }, [edges]);

  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (wrapRef.current) ro.observe(wrapRef.current);
    window.addEventListener("resize", measure);
    const t = setTimeout(measure, 300); // after fonts settle
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      clearTimeout(t);
    };
  }, [measure]);

  const isIncident = (e: ArchEdge) => e.from === active || e.to === active;

  return (
    <div className="arch">
      <div className="arch__wrap" ref={wrapRef}>
        <svg className="arch__lines" aria-hidden="true">
          {lines.map((l, i) => (
            <line
              key={i}
              x1={l.x1}
              y1={l.y1}
              x2={l.x2}
              y2={l.y2}
              className={`arch__line${isIncident(l.edge) ? " arch__line--active" : ""}`}
            />
          ))}
        </svg>
        <div className="arch__flow">
          {tiers.map((tier) => (
            <div className="arch__tier" key={tier}>
              {nodes
                .filter((n) => n.tier === tier)
                .map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    ref={(el) => {
                      nodeRefs.current[n.id] = el;
                    }}
                    className={`arch__node${active === n.id ? " arch__node--active" : ""}${
                      n.unconfirmed ? " arch__node--unconfirmed" : ""
                    }`}
                    onClick={() => setActive(n.id)}
                    aria-pressed={active === n.id}
                  >
                    {n.label}
                  </button>
                ))}
            </div>
          ))}
        </div>
      </div>

      {current && (
        <div className="arch__detail">
          <span className="arch__detail-label">{current.label}</span>
          <p className="arch__detail-role">{current.role}</p>
          {current.tech && current.tech.length > 0 && (
            <div className="arch__detail-tech">
              {current.tech.map((t) => (
                <span key={t} className="arch__chip">
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
      <p className="arch__note">{note}</p>
    </div>
  );
}
