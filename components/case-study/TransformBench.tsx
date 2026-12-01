"use client";

import { Fragment, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { BenchStage, BenchArtifact } from "@/lib/work/case-studies/forgeui";
import { useMotion } from "@/components/hero/MotionContext";

/**
 * ForgeUI's signature interaction: an interactive "transform bench". A single
 * Figma node is carried across the six pipeline stages (fetch → extract → tree
 * → classify → map → emit); selecting a stage morphs the central worktable to
 * show exactly what that instrument produces. State-driven (not scroll-driven),
 * so it reads like a laboratory bench rather than ApplyFlow's scrolling journey.
 */

/* ---- tiny, safe syntax highlighter (keywords / strings / tags / comments) ---- */
const TOKEN =
  /(\/\/[^\n]*|`[^`]*`|"[^"]*"|'[^']*'|\b(?:export|interface|function|return|const|import|from|type|GET|POST)\b|<\/?[A-Za-z][\w.-]*|[{}()[\];,])/g;

function highlight(code: string) {
  return code.split("\n").map((line, li) => {
    const parts = line.split(TOKEN).filter((p) => p !== "" && p !== undefined);
    return (
      <span className="fg-code__line" key={li}>
        {parts.map((p, i) => {
          let cls = "";
          if (/^\/\//.test(p)) cls = "fg-code__com";
          else if (/^[`"']/.test(p)) cls = "fg-code__str";
          else if (/^(export|interface|function|return|const|import|from|type|GET|POST)$/.test(p)) cls = "fg-code__kw";
          else if (/^<\/?[A-Za-z]/.test(p)) cls = "fg-code__tag";
          else if (/^[{}()[\];,]$/.test(p)) cls = "fg-code__punct";
          else if (/^[A-Z][A-Za-z0-9]+$/.test(p)) cls = "fg-code__type";
          return cls ? (
            <span className={cls} key={i}>
              {p}
            </span>
          ) : (
            <Fragment key={i}>{p}</Fragment>
          );
        })}
      </span>
    );
  });
}

function Artifact({ artifact }: { artifact: BenchArtifact }) {
  switch (artifact.type) {
    case "code":
      return (
        <pre className={`fg-code fg-code--${artifact.lang}`}>
          <code>{highlight(artifact.code)}</code>
        </pre>
      );
    case "tokens":
      return (
        <div className="fg-tokens">
          {artifact.groups.map((g) => (
            <div className="fg-tokens__group" key={g.label}>
              <span className="fg-tokens__label">{g.label}</span>
              {g.kind === "color" ? (
                <div className="fg-tokens__swatches">
                  {g.colors?.map((c) => (
                    <div className="fg-swatch" key={c.name}>
                      <span className="fg-swatch__chip" style={{ background: c.hex }} />
                      <span className="fg-swatch__name">{c.name}</span>
                      <span className="fg-swatch__hex">{c.hex}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="fg-tokens__steps">
                  {g.steps?.map((s) => (
                    <span className="fg-step" key={s}>
                      {s}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      );
    case "tree":
      return (
        <div className="fg-tree">
          {artifact.lines.map((l, i) => (
            <div className="fg-tree__row" style={{ paddingLeft: `${l.depth * 1.5}rem` }} key={i}>
              {l.depth > 0 && <span className="fg-tree__branch" aria-hidden="true">└─</span>}
              <span className="fg-tree__name">{l.name}</span>
              <span className="fg-tree__kind">{l.kind}</span>
              {l.meta && <span className="fg-tree__meta">{l.meta}</span>}
            </div>
          ))}
        </div>
      );
    case "classify":
      return (
        <div className="fg-classify">
          <div className="fg-classify__verdict">
            <span className="fg-classify__verdict-label">Verdict</span>
            <span className="fg-classify__kind">{artifact.verdict}</span>
            <span className="fg-classify__conf">{artifact.confidence}</span>
          </div>
          <ul className="fg-classify__signals">
            {artifact.signals.map((s) => (
              <li className={`fg-signal${s.pass ? " fg-signal--on" : ""}`} key={s.label}>
                <span className="fg-signal__mark" aria-hidden="true">
                  {s.pass ? "✓" : "–"}
                </span>
                <span className="fg-signal__label">{s.label}</span>
              </li>
            ))}
          </ul>
        </div>
      );
    case "map":
      return (
        <div className="fg-map">
          {artifact.rows.map((r) => (
            <div className="fg-map__row" key={r.from}>
              <span className="fg-map__from">{r.from}</span>
              <span className="fg-map__arrow" aria-hidden="true">→</span>
              <span className="fg-map__to">{r.to}</span>
            </div>
          ))}
        </div>
      );
  }
}

export function TransformBench({ stages }: { stages: BenchStage[] }) {
  const { motionEnabled, reducedMotion } = useMotion();
  const animate = motionEnabled && !reducedMotion;
  const [active, setActive] = useState(0);
  const tableRef = useRef<HTMLDivElement>(null);
  const stage = stages[active];
  const fill = stages.length > 1 ? active / (stages.length - 1) : 0;

  // Morph the worktable whenever the active stage changes.
  useGSAP(
    () => {
      if (!animate) return;
      gsap.fromTo(
        tableRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }
      );
    },
    { dependencies: [active], scope: tableRef }
  );

  const go = (dir: number) =>
    setActive((a) => Math.min(Math.max(a + dir, 0), stages.length - 1));

  return (
    <div className="fg-bench">
      {/* stage rail */}
      <div className="fg-rail" role="tablist" aria-label="Pipeline stages">
        <div className="fg-rail__track" aria-hidden="true">
          <span className="fg-rail__fill" style={{ transform: `scaleX(${fill})` }} />
        </div>
        <ol className="fg-rail__steps">
          {stages.map((s, i) => (
            <li key={s.id}>
              <button
                type="button"
                role="tab"
                aria-selected={active === i}
                className={`fg-rail__step${active === i ? " fg-rail__step--active" : ""}${
                  i < active ? " fg-rail__step--done" : ""
                }`}
                onClick={() => setActive(i)}
              >
                <span className="fg-rail__dot" aria-hidden="true" />
                <span className="fg-rail__index">{s.index}</span>
                <span className="fg-rail__name">{s.name}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      {/* worktable */}
      <div className="fg-table">
        <div className="fg-table__head">
          <div className="fg-table__title">
            <span className="fg-table__index">{stage.index}</span>
            <span className="fg-table__name">{stage.name}</span>
            <span className="fg-table__tag">{stage.tag}</span>
          </div>
          <div className="fg-table__nav">
            <button
              type="button"
              className="fg-table__arrow"
              onClick={() => go(-1)}
              disabled={active === 0}
              aria-label="Previous stage"
            >
              ←
            </button>
            <button
              type="button"
              className="fg-table__arrow"
              onClick={() => go(1)}
              disabled={active === stages.length - 1}
              aria-label="Next stage"
            >
              →
            </button>
          </div>
        </div>

        <div className="fg-table__surface" ref={tableRef}>
          <Artifact artifact={stage.artifact} />
        </div>

        <p className="fg-table__blurb" aria-live="polite">
          {stage.blurb}
        </p>
      </div>
    </div>
  );
}
