"use client";

import { useState } from "react";
import type { SpendCategory } from "@/lib/work/case-studies/ledger";

/**
 * A small, interactive echo of Ledger's spending chart — proportion before
 * precision. A donut shows the shape of a demo month; selecting a category
 * isolates its share and reveals the thinking behind that part of the
 * interface. Every figure is explicitly illustrative demo data, never a real
 * user result, so the case study reads as design intent rather than a dashboard.
 */

const R = 42;
const C = 2 * Math.PI * R;

export function SpendingViz({
  categories,
  total,
  dataLabel,
}: {
  categories: SpendCategory[];
  total: string;
  dataLabel: string;
}) {
  const [selected, setSelected] = useState(categories[0]?.id);
  const current = categories.find((c) => c.id === selected) ?? categories[0];

  // Cumulative arc offsets around the ring.
  let acc = 0;
  const arcs = categories.map((c) => {
    const start = acc;
    acc += c.pct;
    const len = (c.pct / 100) * C;
    return { cat: c, offset: -(start / 100) * C, dash: Math.max(len - 1.4, 0.5) };
  });

  return (
    <div className="lg-viz">
      <div className="lg-viz__chart">
        <svg className="lg-viz__ring" viewBox="0 0 100 100" role="img" aria-label="Demo spending breakdown by category">
          <g transform="rotate(-90 50 50)">
            {arcs.map(({ cat, offset, dash }) => (
              <circle
                key={cat.id}
                className={`lg-viz__seg${selected === cat.id ? " lg-viz__seg--active" : ""}`}
                cx="50"
                cy="50"
                r={R}
                fill="none"
                stroke={cat.tone}
                strokeWidth={selected === cat.id ? 13 : 10}
                strokeDasharray={`${dash} ${C - dash}`}
                strokeDashoffset={offset}
                onClick={() => setSelected(cat.id)}
                role="button"
                tabIndex={0}
                aria-label={`${cat.label}, ${cat.pct}%`}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelected(cat.id);
                  }
                }}
              />
            ))}
          </g>
        </svg>
        <div className="lg-viz__center">
          <span className="lg-viz__center-total">{total}</span>
          <span className="lg-viz__center-label">demo month</span>
        </div>
      </div>

      <div className="lg-viz__panel">
        <ul className="lg-viz__legend">
          {categories.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                className={`lg-viz__row${selected === c.id ? " lg-viz__row--active" : ""}`}
                onClick={() => setSelected(c.id)}
                aria-pressed={selected === c.id}
              >
                <span className="lg-viz__swatch" style={{ background: c.tone }} />
                <span className="lg-viz__row-label">{c.label}</span>
                <span className="lg-viz__row-amt">${c.amount.toLocaleString()}</span>
                <span className="lg-viz__row-pct">{c.pct}%</span>
              </button>
            </li>
          ))}
        </ul>

        {current && (
          <div className="lg-viz__detail" aria-live="polite">
            <span className="lg-viz__detail-label">{current.label}</span>
            <p className="lg-viz__detail-note">{current.note}</p>
          </div>
        )}

        <p className="lg-viz__data-label">{dataLabel}</p>
      </div>
    </div>
  );
}
