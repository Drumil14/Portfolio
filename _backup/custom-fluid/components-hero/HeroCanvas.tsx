"use client";

import { useEffect, useRef } from "react";
import {
  FluidSimulation,
  type FluidQuality,
} from "../lib-fluid/FluidSimulation";
import type { HeadlineController } from "./HeadlineController";
import { PALETTE } from "./heroContent";

interface HeroCanvasProps {
  active: boolean;
  isTouch: boolean;
  headlineRef: React.RefObject<HTMLElement | null>;
  headlineApiRef: React.RefObject<HeadlineController | null>;
  onUnsupported: () => void;
}

function supportsWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(
      c.getContext("webgl2") ||
      c.getContext("webgl") ||
      c.getContext("experimental-webgl")
    );
  } catch {
    return false;
  }
}

function pickQuality(isTouch: boolean): FluidQuality {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const big = window.innerWidth > 1600;
  return {
    dpr,
    simRes: isTouch ? 110 : 140,
    dyeRes: isTouch ? 512 : big ? 1024 : 768,
    pressureIterations: isTouch ? 18 : 24,
  };
}

/** Draw a whole text element (e.g. ENGINEER) into the type texture. */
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

export function HeroCanvas({
  active,
  isTouch,
  headlineRef,
  headlineApiRef,
  onUnsupported,
}: HeroCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const simRef = useRef<FluidSimulation | null>(null);
  const rafRef = useRef<number>(0);
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!supportsWebGL()) {
      onUnsupported();
      return;
    }

    let disposed = false;
    const quality = pickQuality(isTouch);

    let sim: FluidSimulation;
    try {
      sim = new FluidSimulation(canvas, { quality, palette: PALETTE });
    } catch (err) {
      console.error("[fluid] init failed", err);
      onUnsupported();
      return;
    }
    simRef.current = sim;

    const textCanvas = document.createElement("canvas");
    let lastVersion = -1;
    let dirty = true;

    const rebuildType = () => {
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

      // Stationary ENGINEER.
      drawTextEl(ctx, anchor, anchor.textContent ?? "", +getComputedStyle(anchor).opacity);

      // Rotating first word — per character, clipped to the mask box.
      const firstOpacity = +getComputedStyle(first).opacity;
      const fr = first.getBoundingClientRect();
      ctx.save();
      ctx.beginPath();
      ctx.rect(fr.left, fr.top, fr.width, fr.height);
      ctx.clip();
      first.querySelectorAll<HTMLElement>("[data-hl-char]").forEach((ch) => {
        drawTextEl(
          ctx,
          ch,
          ch.textContent ?? "",
          firstOpacity * +getComputedStyle(ch).opacity
        );
      });
      ctx.restore();

      sim.setTextImage(textCanvas);
    };

    // --- pointer-driven splats (thin, translucent) ---
    const pointer = { x: 0, y: 0, px: 0, py: 0, moved: false, init: false };

    const emitPointer = () => {
      if (!pointer.moved) return;
      const dx = pointer.x - pointer.px;
      const dy = pointer.y - pointer.py;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.1) {
        pointer.moved = false;
        return;
      }
      // Interpolate the pointer path into small sub-splats (~14px apart) so a
      // fast flick becomes a continuous thin trail instead of one huge cloud.
      // Each step carries only its slice of the delta -> narrow, responsive.
      const steps = Math.min(Math.max(1, Math.round(dist / 14)), 8);
      const sdx = dx / steps;
      const sdy = dy / steps;
      const stepSpeed = Math.hypot(sdx, sdy);
      const amount = Math.min(0.05 + stepSpeed * 0.0016, 0.14);
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        sim.splat(pointer.px + dx * t, pointer.py + dy * t, sdx, sdy, amount);
      }
      pointer.px = pointer.x;
      pointer.py = pointer.y;
      pointer.moved = false;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!activeRef.current) return;
      if (!pointer.init) {
        pointer.px = e.clientX;
        pointer.py = e.clientY;
        pointer.init = true;
      }
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.moved = true;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!activeRef.current) return;
      const a = isTouch ? 0.12 : 0.14;
      sim.splat(e.clientX, e.clientY, 0, -22, a);
    };

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (disposed) return;
        sim.resize(pickQuality(isTouch));
        dirty = true;
      }, 150);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("resize", onResize);

    const loop = (now: number, last = now) => {
      if (disposed) return;
      const dt = (now - last) / 1000;
      if (activeRef.current) {
        const v = headlineApiRef.current?.version ?? 0;
        if (dirty || v !== lastVersion) {
          rebuildType();
          lastVersion = v;
          dirty = false;
        }
        emitPointer();
        sim.update(dt);
      }
      rafRef.current = requestAnimationFrame((n) => loop(n, now));
    };

    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    if (fonts?.ready) fonts.ready.then(() => { if (!disposed) dirty = true; });
    rafRef.current = requestAnimationFrame((n) => loop(n));

    return () => {
      disposed = true;
      cancelAnimationFrame(rafRef.current);
      window.clearTimeout(resizeTimer);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", onResize);
      sim.dispose();
      simRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTouch]);

  return <canvas ref={canvasRef} className="hero__canvas" aria-hidden="true" />;
}
