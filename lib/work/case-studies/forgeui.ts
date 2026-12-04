import type { CaseStudyMeta, Chapter, MediaRef } from "./types";

/* ------------------------------------------------------------------ *
 *  ForgeUI — case-study content.
 *
 *  Its own format: an interactive engineering laboratory built around the
 *  Figma → React transformation pipeline, plus the deterministic verifier
 *  that audits the result. Grounded in the ACTUAL repository
 *  (github.com/Drumil14/ForgeUI, inspected 2026-12-01): verified monorepo,
 *  classification heuristic, generator and verification engine. Because it is
 *  verified, nothing here is marked provisional.
 * ------------------------------------------------------------------ */

/* ---- The Transform Bench (signature interaction) ---- */

export type BenchArtifact =
  | { type: "code"; lang: "json" | "tsx" | "bash"; code: string }
  | {
      type: "tokens";
      groups: {
        label: string;
        kind: "color" | "scale";
        colors?: { name: string; hex: string }[];
        steps?: string[];
      }[];
    }
  | { type: "tree"; lines: { depth: number; name: string; kind: string; meta?: string }[] }
  | { type: "classify"; verdict: string; confidence: string; signals: { label: string; pass: boolean }[] }
  | { type: "map"; rows: { from: string; to: string }[] };

export interface BenchStage {
  id: string;
  index: string;
  name: string;
  /** Short technical tag under the stage name. */
  tag: string;
  /** One-line explanation of what this stage does. */
  blurb: string;
  artifact: BenchArtifact;
}

/* ---- The Verifier (deterministic audit) ---- */

export interface VerifyCheck {
  id: string;
  label: string;
  rendered: string;
  nearest: string;
  delta: string;
  status: "pass" | "fail";
}

export interface VerifyMode {
  id: string;
  label: string;
  caption: string;
  violations: number;
  checks: VerifyCheck[];
}

/* ---- The monorepo ---- */

export interface Pkg {
  name: string;
  role: string;
  depends: string;
  tier: number;
}

export interface ForgeUiCaseStudy {
  meta: CaseStudyMeta;
  chapters: Chapter[];
  heroMedia: MediaRef;
  overview: { lead: string; body: string[] };
  bench: { lead: string; caption: string; stages: BenchStage[] };
  verify: { lead: string; body: string; modes: VerifyMode[]; budgetNote: string };
  architecture: { lead: string; body: string; packages: Pkg[]; note: string; stack: string[] };
}

export const FORGEUI: ForgeUiCaseStudy = {
  meta: {
    slug: "forgeui",
    number: "03",
    total: "04",
    title: "ForgeUI",
    intro:
      "A design-to-code toolchain that turns a Figma file into typed React components — and then deterministically verifies that the built site still matches the design.",
    role: "Design Engineering / Developer Tools",
    category: "Developer Tools / Design Engineering",
    tech: [
      "TypeScript",
      "Node 20+",
      "Next.js 15",
      "React 19",
      "Tailwind CSS",
      "Figma REST API",
      "Playwright",
      "Vitest",
      "OKLab color math",
    ],
    links: {
      live: "https://forge-ui-theta.vercel.app/",
      github: "https://github.com/Drumil14/ForgeUI",
    },
    next: { number: "04", name: "Ledger", slug: "ledger", available: false },
  },

  chapters: [
    { id: "overview", index: "01", label: "Overview" },
    { id: "bench", index: "02", label: "The Transform Bench" },
    { id: "verify", index: "03", label: "The Verifier" },
    { id: "architecture", index: "04", label: "Architecture" },
  ],

  heroMedia: {
    kind: "video",
    src: "/projects/forgeui/hero.mp4",
    poster: "/projects/forgeui/hero-poster.webp",
    label: "ForgeUI — workspace walkthrough",
    alt: "ForgeUI walkthrough: workspace, component generation, inspector, and the verifier",
    aspect: "16 / 10",
  },

  overview: {
    lead: "Design-to-code usually means a black box and a hopeful paste. ForgeUI makes both halves inspectable.",
    body: [
      "Most generators hand you an opaque blob of markup and move on. ForgeUI treats the whole round trip — Figma to React, and the built site back to the design — as a deterministic engineering problem: every component kind is decided by a rule you can read, and every token comparison is math, not a model.",
      "There is no LLM anywhere in the pipeline. Classification is a heuristic, verification is perceptual colour math, and the same token scales drive both. The result is a toolchain whose every step you can open up and check.",
    ],
  },

  bench: {
    lead: "Follow one node across the bench — a Figma frame becoming a typed React component, one instrument at a time.",
    caption:
      "A six-stage pipeline in @forgeui/core and @forgeui/generate. Select a stage to inspect what it produces.",
    stages: [
      {
        id: "fetch",
        index: "01",
        name: "Fetch",
        tag: "Figma REST API",
        blurb:
          "A file key — or a pasted Figma URL — is resolved by @forgeui/core and pulled through the Figma REST API. Committed fixtures stand in during tests, so the suite needs no network and no token.",
        artifact: {
          type: "code",
          lang: "json",
          code: `// GET /v1/files/:key/nodes?ids=12:34
{
  "name": "Button/Primary",
  "type": "FRAME",
  "layoutMode": "HORIZONTAL",
  "absoluteBoundingBox": { "width": 128, "height": 40 },
  "itemSpacing": 8,
  "cornerRadius": 8,
  "fills": [{ "color": { "r": 0.07, "g": 0.07, "b": 0.07 } }],
  "children": [{ "type": "TEXT", "characters": "Get started" }]
}`,
        },
      },
      {
        id: "extract",
        index: "02",
        name: "Extract",
        tag: "Design tokens",
        blurb:
          "Colour, spacing, type and radii are pulled into deduplicated, sorted scales. Colour is carried in OKLab, so 'close' means perceptually close — never just hex-close.",
        artifact: {
          type: "tokens",
          groups: [
            {
              label: "Color · OKLab",
              kind: "color",
              colors: [
                { name: "ink", hex: "#111111" },
                { name: "ivory", hex: "#f2ede4" },
                { name: "copper", hex: "#b87333" },
              ],
            },
            { label: "Spacing", kind: "scale", steps: ["4", "8", "12", "16", "24", "32"] },
            { label: "Type", kind: "scale", steps: ["12", "14", "16", "20", "24"] },
            { label: "Radius", kind: "scale", steps: ["4", "8", "12", "999"] },
          ],
        },
      },
      {
        id: "tree",
        index: "03",
        name: "Layer tree",
        tag: "Normalized model",
        blurb:
          "The raw node graph is normalised into a typed layer tree — geometry, auto-layout and children in the exact shape the generator expects downstream.",
        artifact: {
          type: "tree",
          lines: [
            { depth: 0, name: "Button/Primary", kind: "FRAME", meta: "row · 128×40 · r8" },
            { depth: 1, name: "Label", kind: "TEXT", meta: '"Get started"' },
          ],
        },
      },
      {
        id: "classify",
        index: "04",
        name: "Classify",
        tag: "Component kind",
        blurb:
          "A three-signal heuristic — name first, then geometry, then layout — decides the kind. No model: every verdict is a rule you can read back.",
        artifact: {
          type: "classify",
          verdict: "Button",
          confidence: "name + geometry",
          signals: [
            { label: "name matches /btn | button | cta/", pass: true },
            { label: "horizontal auto-layout", pass: true },
            { label: "height 40px ∈ [24, 64]", pass: true },
            { label: "aspect 3.2 ∈ [1.5, 8]", pass: true },
            { label: "contains a TEXT child", pass: true },
          ],
        },
      },
      {
        id: "map",
        index: "05",
        name: "Map",
        tag: "Tailwind classes",
        blurb:
          "Each resolved style is matched to the nearest Tailwind utility through the token scales — so the output reads in classes a designer would recognise, not inline hex.",
        artifact: {
          type: "map",
          rows: [
            { from: "fill #111111", to: "bg-neutral-900" },
            { from: "text #f2ede4", to: "text-neutral-100" },
            { from: "padding 12 / 24", to: "py-3 px-6" },
            { from: "itemSpacing 8", to: "gap-2" },
            { from: "cornerRadius 8", to: "rounded-lg" },
          ],
        },
      },
      {
        id: "emit",
        index: "06",
        name: "Emit",
        tag: "React + Tailwind",
        blurb:
          "The kind's generator emits a complete, typed component — props, variants and semantic HTML included. An unknown node falls back to a Container that mirrors its layout, so nothing is ever lost.",
        artifact: {
          type: "code",
          lang: "tsx",
          code: `export interface ButtonProps {
  variant?: "primary" | "ghost";
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
  onClick?: () => void;
}

export function Button({
  variant = "primary",
  size = "md",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className="inline-flex items-center gap-2
        py-3 px-6 rounded-lg
        bg-neutral-900 text-neutral-100"
      {...props}
    >
      {children}
    </button>
  );
}`,
        },
      },
    ],
  },

  verify: {
    lead: "Generation is only half the problem. The other half is proving the built site still matches the design.",
    body:
      "The verifier drives a page with Playwright, reads computed styles, and compares them to the same token scales — deterministically, with a tolerance that absorbs sub-pixel rendering noise. Toggle a drifted build to watch the violations surface.",
    modes: [
      {
        id: "compliant",
        label: "Compliant build",
        caption: "Every rendered value lands on a token scale. Within budget.",
        violations: 0,
        checks: [
          { id: "sp", label: "Spacing", rendered: "16px", nearest: "16", delta: "Δ0", status: "pass" },
          { id: "co", label: "Color · OKLab ΔE", rendered: "#121212", nearest: "ink", delta: "ΔE 0.4", status: "pass" },
          { id: "ct", label: "Contrast (normal)", rendered: "8.9 : 1", nearest: "≥ 4.5", delta: "pass", status: "pass" },
          { id: "ra", label: "Radius", rendered: "8px", nearest: "8", delta: "Δ0", status: "pass" },
          { id: "ty", label: "Type size", rendered: "16px", nearest: "16", delta: "Δ0", status: "pass" },
        ],
      },
      {
        id: "drifted",
        label: "Drifted build",
        caption: "Three values slipped off the scale — flagged with the nearest token.",
        violations: 3,
        checks: [
          { id: "sp", label: "Spacing", rendered: "21px", nearest: "24", delta: "Δ3 off-scale", status: "fail" },
          { id: "co", label: "Color · OKLab ΔE", rendered: "#2a2a2a", nearest: "ink", delta: "ΔE 7.8 drift", status: "fail" },
          { id: "ct", label: "Contrast (normal)", rendered: "3.1 : 1", nearest: "≥ 4.5", delta: "below AA", status: "fail" },
          { id: "ra", label: "Radius", rendered: "8px", nearest: "8", delta: "Δ0", status: "pass" },
          { id: "ty", label: "Type size", rendered: "16px", nearest: "16", delta: "Δ0", status: "pass" },
        ],
      },
    ],
    budgetNote:
      "Each run emits a JSON report (violations, severity, selectors) and a self-contained HTML report with screenshots and overlays. A configurable budget turns it into a gate: forgeui verify <url> --file <key> --budget 0.",
  },

  architecture: {
    lead: "One token model, two engines, shared by a CLI and a web workspace.",
    body:
      "ForgeUI is a TypeScript monorepo on npm workspaces. A single core — Figma clients, token extraction and colour math — feeds two independent engines that never import each other, so generation and verification evolve on their own.",
    packages: [
      { name: "@forgeui/core", role: "Figma clients · token extraction · OKLab + contrast math", depends: "foundation", tier: 0 },
      { name: "@forgeui/generate", role: "Layer-tree parser · classifier · React/Tailwind generator · a11y", depends: "core", tier: 1 },
      { name: "@forgeui/verify", role: "Playwright style extraction · scale matching · JSON + HTML reports", depends: "core", tier: 1 },
      { name: "@forgeui/cli", role: "generate & verify commands for local use and CI", depends: "generate · verify", tier: 2 },
      { name: "apps/web", role: "Next.js 15 / React 19 workspace to import and inspect", depends: "generate · core", tier: 2 },
    ],
    note: "Fixture-based tests (committed Figma JSON) plus golden snapshots keep the pipeline deterministic — the suite runs with no network and no credentials.",
    stack: [
      "TypeScript monorepo",
      "npm workspaces",
      "Next.js 15",
      "React 19",
      "Tailwind CSS",
      "Figma REST API",
      "Playwright",
      "Vitest",
      "OKLab color math",
    ],
  },
};
