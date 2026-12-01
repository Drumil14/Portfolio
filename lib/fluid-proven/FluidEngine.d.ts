import type { CSSProperties, ReactElement } from "react";

/** Preset/display + simulation controls for the vendored fluid engine. */
export interface FluidEngineProps {
  /** Dye colours (hex). Ignored when `rainbow` is true. */
  colors?: string[];
  /** Cycle hue automatically instead of using `colors`. */
  rainbow?: boolean;
  colorSpeed?: number;
  /** Dye amount injected per splat (density). */
  intensity?: number;
  /** Splat radius. */
  size?: number;
  /** Splat velocity force. */
  force?: number;
  /** Vorticity / curl strength. */
  swirl?: number;
  /** Dye persistence (higher = slower density dissipation). */
  trail?: number;
  /** Velocity persistence (higher = slower velocity dissipation). */
  momentum?: number;
  /** Normal-based shading on the dye (0..1). */
  shading?: number;
  /** Bloom/glow amount (0..1). */
  glow?: number;
  /** Preset B: transparent liquid refraction display. */
  glass?: boolean;
  /** Global output opacity (0..1). */
  opacity?: number;
  /** Refraction strength (only used when `glass`). */
  refract?: number;
  /** Stage 3 — crisp hero type layer refracted by the fluid fields. */
  textCanvas?: HTMLCanvasElement | null;
  /** Enable the hero typography display branch. */
  heroType?: boolean;
  /** Type refraction scale (velocity → px). */
  typeRefract?: number;
  /** Hard clamp on type displacement (px). */
  typeRefractMax?: number;
  /** Metallic reveal strength inside the type (0..1). */
  typeTint?: number;
  /** Near-black type colour (hex). */
  inkColor?: string;
  quality?: "low" | "medium" | "high";
  clickSplash?: boolean;
  intro?: boolean;
  contained?: boolean;
  theme?: "light" | "dark";
  zIndex?: number;
  className?: string;
  style?: CSSProperties;
}

declare const FluidEngine: (props: FluidEngineProps) => ReactElement;
export default FluidEngine;
