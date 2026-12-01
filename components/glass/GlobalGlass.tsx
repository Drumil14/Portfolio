"use client";

import { useEffect, useRef } from "react";
import { GlassLens } from "@/lib/glass/GlassLens";
import { APPROVED_GLASS, GLASS_BACKDROP } from "@/lib/glass/approved";
import { getGlassLayers, onGlassChange } from "@/lib/glass/glassRegistry";
import { useMotion } from "@/components/hero/MotionContext";

/**
 * The SINGLE, persistent liquid-glass instance for the entire portfolio.
 * Mounted once in the root layout, so it survives route transitions with no
 * restart/flicker. It renders a full-viewport scene (site backdrop + whatever
 * sections register via the glass registry) and a cursor-following refraction
 * lens, sitting BEHIND transparent page content (z-index 0, pointer-events
 * none) so foreground UI stays crisp, interactive, and selectable on top.
 */

function supportsWebGL2(): boolean {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

export function GlobalGlass() {
  const { glassEnabled, _setGlassRendering } = useMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!glassEnabled || !supportsWebGL2()) {
      canvas.style.opacity = "0"; // hide any stale frame when the glass is off
      _setGlassRendering(false);
      return;
    }

    if (!sceneRef.current) sceneRef.current = document.createElement("canvas");
    const scene = sceneRef.current;
    let counter = 0;

    // Repaint the scene texture: site backdrop + every registered layer, in
    // CSS-pixel space (canvas pre-scaled by DPR). Event-driven, not per-frame.
    const redraw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const w = Math.round(vw * dpr);
      const h = Math.round(vh * dpr);
      // Only reallocate the canvas on an actual size change — setting width/height
      // every scroll frame would clear+reallocate and cause jitter.
      if (scene.width !== w || scene.height !== h) {
        scene.width = w;
        scene.height = h;
      }
      const ctx = scene.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);
      ctx.fillStyle = GLASS_BACKDROP;
      ctx.fillRect(0, 0, vw, vh);
      for (const paint of getGlassLayers()) paint(ctx, vw, vh);
      scene.dataset.v = String(++counter);
    };

    redraw();
    let lens: GlassLens;
    try {
      lens = new GlassLens(canvas, {
        scene: () => scene,
        settings: () => APPROVED_GLASS,
      });
    } catch (err) {
      console.error("[glass] init failed", err);
      _setGlassRendering(false);
      return;
    }
    canvas.style.opacity = "1";
    _setGlassRendering(true);

    const onChange = () => redraw();
    const onResize = () => redraw();
    const unsub = onGlassChange(onChange);
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onResize, { passive: true });

    return () => {
      unsub();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onResize);
      lens.dispose();
      canvas.style.opacity = "0";
      _setGlassRendering(false);
    };
  }, [glassEnabled, _setGlassRendering]);

  // Critical layout is inline (not CSS-dependent): a full-viewport overlay that
  // sits behind page content and never intercepts pointer events.
  return (
    <canvas
      ref={canvasRef}
      className="global-glass"
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        zIndex: -1,
        pointerEvents: "none",
        opacity: 0,
        transition: "opacity 0.4s ease",
      }}
    />
  );
}
