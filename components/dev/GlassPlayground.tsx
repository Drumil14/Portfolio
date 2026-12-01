"use client";

import { useEffect, useRef, useState } from "react";
import { GlassLens, type GlassSettings } from "@/lib/glass/GlassLens";
import { Headline } from "@/components/hero/Headline";
import { MotionProvider } from "@/components/hero/MotionContext";
import type { HeadlineController } from "@/components/hero/HeadlineController";
import "./fluid-playground.css";

/**
 * DEV-ONLY liquid-glass playground (`/dev/glass`).
 *
 * A premium Apple-style refractive lens follows the cursor and bends the crisp
 * typography — no ink, no dye, no frosted blur. The type lives in a full-res
 * "scene" texture (ivory + near-black type) that the lens samples 1:1 outside
 * and with a single clamped tap inside, so it stays crisp and readable.
 *
 * Three selectable variants for Drumil to choose from before hero integration.
 */

const IVORY = "#efeeea";
const INK = "#141414";

const VARIANTS = [
  { key: 0, label: "1 · Lens", blurb: "Circular glass lens" },
  { key: 1, label: "2 · Field", blurb: "Soft organic liquid-glass field" },
  { key: 2, label: "3 · Ribbon", blurb: "Thin refractive ribbon / wave" },
];

const DEFAULTS: GlassSettings = {
  variant: 0,
  radius: 0.2,
  refract: 0.04,
  magnify: 1.14,
  chroma: 0.0035,
  highlight: 0.5,
  edge: 0.03,
  easing: 0.14,
};

const SLIDERS: {
  key: keyof GlassSettings;
  label: string;
  min: number;
  max: number;
  step: number;
}[] = [
  { key: "radius", label: "Lens size", min: 0.06, max: 0.45, step: 0.005 },
  { key: "refract", label: "Refraction", min: 0, max: 0.12, step: 0.002 },
  { key: "magnify", label: "Magnification", min: 1, max: 1.6, step: 0.01 },
  { key: "chroma", label: "Chromatic sep.", min: 0, max: 0.02, step: 0.0005 },
  { key: "highlight", label: "Highlight / reflection", min: 0, max: 1.5, step: 0.02 },
  { key: "edge", label: "Edge softness", min: 0.004, max: 0.12, step: 0.002 },
  { key: "easing", label: "Follow easing", min: 0.03, max: 0.5, step: 0.01 },
];

function drawTextEl(
  ctx: CanvasRenderingContext2D,
  el: HTMLElement,
  text: string,
  alpha: number
) {
  if (alpha <= 0.01 || !text) return;
  const rect = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  const fontSize = parseFloat(cs.fontSize);
  const ls = cs.letterSpacing === "normal" ? 0 : parseFloat(cs.letterSpacing);
  ctx.font = `${cs.fontWeight} ${fontSize}px ${cs.fontFamily}`;
  if ("letterSpacing" in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${ls}px`;
  }
  const m = ctx.measureText(text);
  const ascent = m.fontBoundingBoxAscent || fontSize * 0.74;
  const descent = m.fontBoundingBoxDescent || fontSize * 0.2;
  const baselineY = rect.top + (rect.height - (ascent + descent)) / 2 + ascent;
  ctx.globalAlpha = alpha;
  ctx.fillText(text, rect.left, baselineY);
  ctx.globalAlpha = 1;
}

function GlassInner() {
  const headlineRef = useRef<HTMLElement>(null);
  const apiRef = useRef<HeadlineController | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scene] = useState<HTMLCanvasElement | null>(() =>
    typeof document !== "undefined" ? document.createElement("canvas") : null
  );
  const [ctrl, setCtrl] = useState<GlassSettings>(DEFAULTS);
  const ctrlRef = useRef(ctrl);
  ctrlRef.current = ctrl;
  const [panelOpen, setPanelOpen] = useState(true);

  // Rasterise ivory + crisp type into the scene texture canvas.
  useEffect(() => {
    if (!scene) return;
    let raf = 0;
    let lastVersion = -1;
    let dirty = true;
    let counter = 0;

    const rebuild = () => {
      const root = headlineRef.current;
      if (!root) return;
      const first = root.querySelector<HTMLElement>(".hero__hl-first");
      const anchor = root.querySelector<HTMLElement>(".hero__hl-anchor");
      if (!first || !anchor) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      scene.width = Math.round(window.innerWidth * dpr);
      scene.height = Math.round(window.innerHeight * dpr);
      const ctx = scene.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
      ctx.fillStyle = IVORY;
      ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.fillStyle = INK;
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";

      drawTextEl(ctx, anchor, anchor.textContent ?? "", +getComputedStyle(anchor).opacity);

      const firstOpacity = +getComputedStyle(first).opacity;
      const fr = first.getBoundingClientRect();
      ctx.save();
      ctx.beginPath();
      ctx.rect(fr.left, fr.top, fr.width, fr.height);
      ctx.clip();
      first.querySelectorAll<HTMLElement>("[data-hl-char]").forEach((ch) => {
        drawTextEl(ctx, ch, ch.textContent ?? "", firstOpacity * +getComputedStyle(ch).opacity);
      });
      ctx.restore();

      scene.dataset.v = String(++counter);
    };

    const loop = () => {
      const v = apiRef.current?.version ?? 0;
      if (dirty || v !== lastVersion) {
        rebuild();
        lastVersion = v;
        dirty = false;
      }
      raf = requestAnimationFrame(loop);
    };
    const onResize = () => { dirty = true; };
    window.addEventListener("resize", onResize);
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    if (fonts?.ready) fonts.ready.then(() => { dirty = true; });
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [scene]);

  // Glass lens renderer.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !scene) return;
    let lens: GlassLens | null = null;
    try {
      lens = new GlassLens(canvas, {
        scene: () => scene,
        settings: () => ctrlRef.current,
      });
    } catch (err) {
      console.error("[glass] init failed", err);
    }
    return () => lens?.dispose();
  }, [scene]);

  return (
    <div className="fp">
      {/* hidden-but-measured crisp DOM type (source for the scene texture) */}
      <div className="hero hero--fluid" style={{ position: "absolute", inset: 0 }}>
        <Headline containerRef={headlineRef} apiRef={apiRef} />
      </div>

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
      />

      <div className="fp__hint">Move the cursor across the type · liquid-glass lens</div>

      <div className={`fp__panel${panelOpen ? "" : " fp__panel--closed"}`}>
        <div className="fp__panel-head">
          <span className="fp__title">Glass lens · dev</span>
          <button
            type="button"
            className="fp__collapse"
            onClick={() => setPanelOpen((v) => !v)}
            aria-label={panelOpen ? "Collapse" : "Expand"}
          >
            {panelOpen ? "–" : "+"}
          </button>
        </div>
        {panelOpen && (
          <>
            <div className="fp__presets">
              {VARIANTS.map((v) => (
                <button
                  key={v.key}
                  type="button"
                  className={`fp__preset${ctrl.variant === v.key ? " fp__preset--active" : ""}`}
                  onClick={() => setCtrl((p) => ({ ...p, variant: v.key }))}
                >
                  {v.label}
                </button>
              ))}
            </div>
            <p className="fp__blurb">{VARIANTS.find((v) => v.key === ctrl.variant)?.blurb}</p>
            <div className="fp__sliders">
              {SLIDERS.map((s) => (
                <label key={s.key} className="fp__row">
                  <span className="fp__label">{s.label}</span>
                  <input
                    type="range"
                    min={s.min}
                    max={s.max}
                    step={s.step}
                    value={ctrl[s.key]}
                    onChange={(e) =>
                      setCtrl((p) => ({ ...p, [s.key]: parseFloat(e.target.value) }))
                    }
                  />
                  <span className="fp__value">{ctrl[s.key].toFixed(3)}</span>
                </label>
              ))}
            </div>
            <div className="fp__actions">
              <button
                type="button"
                className="fp__reset"
                onClick={() => setCtrl((p) => ({ ...DEFAULTS, variant: p.variant }))}
              >
                Reset sliders
              </button>
            </div>
            <p className="fp__credit">
              Custom WebGL2 refraction lens · crisp type preserved · no dye/blur.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export function GlassPlayground() {
  return (
    <MotionProvider>
      <GlassInner />
    </MotionProvider>
  );
}
