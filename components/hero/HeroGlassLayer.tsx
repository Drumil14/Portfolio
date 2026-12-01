"use client";

import { useEffect } from "react";
import {
  registerGlassLayer,
  markGlassDirty,
} from "@/lib/glass/glassRegistry";
import type { HeadlineController } from "./HeadlineController";

/**
 * Registers the hero's big headline as a refractable layer for the global glass
 * lens. The type is drawn into the shared scene at full device resolution (the
 * scene canvas is pre-scaled by DPR), so the lens refracts crisp typography
 * without rendering text at the simulation resolution. Marks the scene dirty on
 * title rotation and resize. Registered only while `active` (after the hero
 * entrance has handed off), preserving the entrance animation.
 */

const INK = "#151515";

interface HeroGlassLayerProps {
  active: boolean;
  headlineRef: React.RefObject<HTMLElement | null>;
  headlineApiRef: React.RefObject<HeadlineController | null>;
}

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

export function HeroGlassLayer({
  active,
  headlineRef,
  headlineApiRef,
}: HeroGlassLayerProps) {
  useEffect(() => {
    if (!active) return;

    const paint = (ctx: CanvasRenderingContext2D) => {
      const root = headlineRef.current;
      if (!root) return;
      const first = root.querySelector<HTMLElement>(".hero__hl-first");
      const anchor = root.querySelector<HTMLElement>(".hero__hl-anchor");
      if (!first || !anchor) return;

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
    };

    const unregister = registerGlassLayer("hero-headline", paint);

    // Repaint on rotation (controller version) and resize.
    let raf = 0;
    let lastVersion = -1;
    const watch = () => {
      const v = headlineApiRef.current?.version ?? 0;
      if (v !== lastVersion) {
        lastVersion = v;
        markGlassDirty();
      }
      raf = requestAnimationFrame(watch);
    };
    const onResize = () => markGlassDirty();
    window.addEventListener("resize", onResize);
    raf = requestAnimationFrame(watch);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      unregister();
    };
  }, [active, headlineRef, headlineApiRef]);

  return null;
}
