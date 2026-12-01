"use client";

import { useEffect, useRef, useState } from "react";
import FluidEngine from "@/lib/fluid-proven/FluidEngine";
import { Headline } from "@/components/hero/Headline";
import { MotionProvider } from "@/components/hero/MotionContext";
import type { HeadlineController } from "@/components/hero/HeadlineController";
import "./fluid-playground.css";

/**
 * DEV-ONLY Stage 3 preview (`/dev/hero`): the approved champagne fluid driving
 * LOCALIZED refraction of the real hero typography. The type is rasterised at
 * full device resolution into a texture (NOT at the simulation resolution) and
 * refracted with a clamped, dye-masked offset, so it stays crisp and readable.
 *
 * This does not touch the live hero — it is a tunable prototype for approval.
 */

const CHAMPAGNE = ["#d8c7a6", "#cfd2d4", "#b98f63"];

/** Draw one text element (e.g. ENGINEER) into the type texture. */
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

interface Controls {
  typeRefract: number;
  typeTint: number;
  opacity: number;
  size: number;
  force: number;
  intensity: number;
  swirl: number;
  trail: number;
}

const DEFAULTS: Controls = {
  typeRefract: 2.5,
  typeTint: 0.85,
  opacity: 0.95,
  size: 1,
  force: 1.1,
  intensity: 1.8,
  swirl: 3,
  trail: 1.8,
};

const SLIDERS: {
  key: keyof Controls;
  label: string;
  min: number;
  max: number;
  step: number;
}[] = [
  { key: "typeRefract", label: "Type refraction", min: 0, max: 8, step: 0.1 },
  { key: "typeTint", label: "Metallic in type", min: 0, max: 1, step: 0.02 },
  { key: "opacity", label: "Fluid opacity", min: 0.1, max: 1, step: 0.02 },
  { key: "size", label: "Radius", min: 0.2, max: 3, step: 0.05 },
  { key: "force", label: "Velocity", min: 0, max: 3, step: 0.05 },
  { key: "intensity", label: "Density", min: 0.1, max: 3, step: 0.05 },
  { key: "swirl", label: "Curl", min: 0, max: 8, step: 0.1 },
  { key: "trail", label: "Density persistence", min: 0.2, max: 4, step: 0.05 },
];

function PreviewInner() {
  const headlineRef = useRef<HTMLElement>(null);
  const apiRef = useRef<HeadlineController | null>(null);
  // Create the texture canvas before first render so the engine receives it at
  // mount (lazy init, SSR-guarded).
  const [textCanvas] = useState<HTMLCanvasElement | null>(() =>
    typeof document !== "undefined" ? document.createElement("canvas") : null
  );
  const [ctrl, setCtrl] = useState<Controls>(DEFAULTS);
  const [panelOpen, setPanelOpen] = useState(true);

  // Rasterise the crisp DOM type into a full-resolution texture canvas,
  // re-drawing on title rotation (apiRef.version), resize and font load.
  useEffect(() => {
    if (!textCanvas) return;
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
      textCanvas.width = Math.round(window.innerWidth * dpr);
      textCanvas.height = Math.round(window.innerHeight * dpr);
      const ctx = textCanvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, textCanvas.width, textCanvas.height);
      ctx.scale(dpr, dpr);
      ctx.fillStyle = "#ffffff";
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

      textCanvas.dataset.v = String(++counter);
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

    const onResize = () => {
      dirty = true;
    };
    window.addEventListener("resize", onResize);
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    if (fonts?.ready) fonts.ready.then(() => { dirty = true; });
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [textCanvas]);

  return (
    <div className="fp">
      {/* Hidden-but-measured crisp DOM type (hero--fluid hides the <h1>). */}
      <div className="hero hero--fluid" style={{ position: "absolute", inset: 0 }}>
        <Headline containerRef={headlineRef} apiRef={apiRef} />
      </div>

      <FluidEngine
        heroType
        textCanvas={textCanvas}
        inkColor="#141414"
        colors={CHAMPAGNE}
        rainbow={false}
        theme="dark"
        shading={0}
        glow={0}
        typeRefract={ctrl.typeRefract}
        typeTint={ctrl.typeTint}
        opacity={ctrl.opacity}
        size={ctrl.size}
        force={ctrl.force}
        intensity={ctrl.intensity}
        swirl={ctrl.swirl}
        trail={ctrl.trail}
        momentum={1.2}
        quality="high"
        intro
        clickSplash
        zIndex={2}
      />

      <div className="fp__hint">Move the cursor across the type · click to splash</div>

      <div className={`fp__panel${panelOpen ? "" : " fp__panel--closed"}`}>
        <div className="fp__panel-head">
          <span className="fp__title">Hero fluid · Stage 3 · dev</span>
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
            <p className="fp__blurb">Champagne fluid · crisp type · localized refraction</p>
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
                  <span className="fp__value">{ctrl[s.key].toFixed(2)}</span>
                </label>
              ))}
            </div>
            <div className="fp__actions">
              <button type="button" className="fp__reset" onClick={() => setCtrl(DEFAULTS)}>
                Reset sliders
              </button>
            </div>
            <p className="fp__credit">
              Engine: PavelDoGreat WebGL-Fluid-Simulation (MIT) · react-bits port.
              Solver unmodified; type layer is a display-pass addition.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export function HeroFluidPreview() {
  return (
    <MotionProvider>
      <PreviewInner />
    </MotionProvider>
  );
}
