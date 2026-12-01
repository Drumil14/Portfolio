import type { GlassSettings } from "./GlassLens";

/**
 * The APPROVED liquid-glass interaction (soft organic field variant) — locked
 * by Drumil on 2026-11-30. This is a permanent part of the portfolio's visual
 * identity; do not redesign or exaggerate it. Tweak only on explicit request.
 */
export const APPROVED_GLASS: GlassSettings = {
  variant: 1, // soft organic liquid-glass field
  radius: 0.22,
  refract: 0.048,
  magnify: 1.24,
  chroma: 0.009,
  highlight: 0.0, // pure refraction — invisible over flat background
  edge: 0.12,
  easing: 0.36,
};

/** Backdrop the lens refracts type against (the site background). */
export const GLASS_BACKDROP = "#efeeea";
