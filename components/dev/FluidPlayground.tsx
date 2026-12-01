"use client";

import { useState } from "react";
import FluidEngine, {
  type FluidEngineProps,
} from "@/lib/fluid-proven/FluidEngine";
import "./fluid-playground.css";

/**
 * DEV-ONLY fluid playground (`/dev/fluid`).
 *
 * Stage 1: demonstrate the proven solver's raw motion (default "Raw" preset),
 *          native cursor, no typography/metallic/custom processing.
 * Stage 2: three selectable presets (ink / refraction / champagne) + a live
 *          controls panel so the look can be dialed in without code changes.
 *
 * No hero typography is integrated here — that is Stage 3, pending approval.
 */

type PresetKey = "raw" | "ink" | "refraction" | "champagne";

/** Display-side config per preset (colours, theme, shading, glass…). */
const PRESETS: Record<
  PresetKey,
  { label: string; blurb: string; display: Partial<FluidEngineProps> }
> = {
  raw: {
    label: "Raw",
    blurb: "Proven solver, neutral ink — judge the motion itself",
    display: {
      rainbow: false,
      colors: ["#2a2a2a"],
      theme: "light",
      shading: 0.25,
      glow: 0,
      glass: false,
    },
  },
  ink: {
    label: "A · Ink",
    blurb: "Translucent black ink",
    display: {
      rainbow: false,
      colors: ["#141414"],
      theme: "light",
      shading: 0.15,
      glow: 0,
      glass: false,
    },
  },
  refraction: {
    label: "B · Refraction",
    blurb: "Transparent liquid refraction",
    display: {
      rainbow: false,
      colors: ["#e8e4da"],
      theme: "light",
      shading: 0,
      glow: 0,
      glass: true,
    },
  },
  champagne: {
    label: "C · Champagne",
    blurb: "Subtle champagne metallic liquid",
    display: {
      rainbow: false,
      colors: ["#d8c7a6", "#cfd2d4", "#b98f63"],
      theme: "light",
      shading: 1,
      glow: 0.12,
      glass: false,
    },
  },
};

/** Live simulation controls (shared across presets). */
interface SimControls {
  size: number;
  force: number;
  intensity: number;
  swirl: number;
  momentum: number;
  trail: number;
  refract: number;
  opacity: number;
}

const DEFAULT_SIM: SimControls = {
  size: 1,
  force: 1.1,
  intensity: 1.8,
  swirl: 3,
  momentum: 1.2,
  trail: 1.8,
  refract: 1,
  opacity: 0.95,
};

const SLIDERS: {
  key: keyof SimControls;
  label: string;
  min: number;
  max: number;
  step: number;
}[] = [
  { key: "size", label: "Radius", min: 0.2, max: 3, step: 0.05 },
  { key: "force", label: "Velocity", min: 0, max: 3, step: 0.05 },
  { key: "intensity", label: "Density", min: 0.1, max: 3, step: 0.05 },
  { key: "swirl", label: "Curl", min: 0, max: 8, step: 0.1 },
  { key: "momentum", label: "Velocity persistence", min: 0.2, max: 3, step: 0.05 },
  { key: "trail", label: "Density persistence", min: 0.2, max: 4, step: 0.05 },
  { key: "refract", label: "Refraction (preset B)", min: 0, max: 2, step: 0.05 },
  { key: "opacity", label: "Opacity", min: 0.1, max: 1, step: 0.02 },
];

export function FluidPlayground() {
  const [preset, setPreset] = useState<PresetKey>("champagne");
  const [sim, setSim] = useState<SimControls>(DEFAULT_SIM);
  const [panelOpen, setPanelOpen] = useState(true);

  const display = PRESETS[preset].display;

  return (
    <div className="fp">
      <FluidEngine
        // Remount per preset so the display program rebinds cleanly.
        key={preset}
        {...display}
        size={sim.size}
        force={sim.force}
        intensity={sim.intensity}
        swirl={sim.swirl}
        momentum={sim.momentum}
        trail={sim.trail}
        refract={sim.refract}
        opacity={sim.opacity}
        quality="high"
        intro
        clickSplash
        zIndex={1}
      />

      <div className="fp__hint">
        Move the cursor to stir · click to splash
      </div>

      <div className={`fp__panel${panelOpen ? "" : " fp__panel--closed"}`}>
        <div className="fp__panel-head">
          <span className="fp__title">Fluid playground · dev</span>
          <button
            type="button"
            className="fp__collapse"
            onClick={() => setPanelOpen((v) => !v)}
            aria-label={panelOpen ? "Collapse panel" : "Expand panel"}
          >
            {panelOpen ? "–" : "+"}
          </button>
        </div>

        {panelOpen && (
          <>
            <div className="fp__presets">
              {(Object.keys(PRESETS) as PresetKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  className={`fp__preset${
                    preset === key ? " fp__preset--active" : ""
                  }`}
                  onClick={() => setPreset(key)}
                >
                  {PRESETS[key].label}
                </button>
              ))}
            </div>
            <p className="fp__blurb">{PRESETS[preset].blurb}</p>

            <div className="fp__sliders">
              {SLIDERS.map((s) => (
                <label key={s.key} className="fp__row">
                  <span className="fp__label">{s.label}</span>
                  <input
                    type="range"
                    min={s.min}
                    max={s.max}
                    step={s.step}
                    value={sim[s.key]}
                    onChange={(e) =>
                      setSim((prev) => ({
                        ...prev,
                        [s.key]: parseFloat(e.target.value),
                      }))
                    }
                  />
                  <span className="fp__value">{sim[s.key].toFixed(2)}</span>
                </label>
              ))}
            </div>

            <div className="fp__actions">
              <button
                type="button"
                className="fp__reset"
                onClick={() => setSim(DEFAULT_SIM)}
              >
                Reset sliders
              </button>
            </div>

            <p className="fp__credit">
              Engine: PavelDoGreat WebGL-Fluid-Simulation (MIT) · react-bits
              SplashCursor port. Solver unmodified.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
