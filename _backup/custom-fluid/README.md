# Custom fluid engine — ARCHIVED BACKUP (not in the build)

This is the original **hand-written** GPU fluid implementation that drove the
hero in Phase 01. It was removed from the active hero on 2026-11-30 after repeated
visual-quality issues, in favour of a proven third-party solver (see
`lib/fluid-proven/`). Kept here only as reference — e.g. the display/composite
ideas (localized refraction, metallic-in-type reveal) may inform Stage 3.

This folder is excluded from `tsconfig.json` and is imported by nothing, so it is
neither type-checked nor bundled.

Contents:
- `lib-fluid/FluidSimulation.ts` — the custom Navier–Stokes solver + double-FBO.
- `lib-fluid/shaders.ts` — solver + bespoke display/composite GLSL.
- `components-hero/HeroCanvas.tsx` — React mount, DOM→texture rasterisation,
  pointer→splat input (its import path was repointed to the sibling `lib-fluid/`).
