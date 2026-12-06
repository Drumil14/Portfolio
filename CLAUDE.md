# Portfolio — project guide

Awwwards-quality personal portfolio for **Drumil Mistry** (Design Engineer &
Full-Stack Engineer). Next.js (App Router) + TypeScript + Tailwind v4 + GSAP.
Warm-ivory palette, near-black type, Geist display font.

Build scope is **incremental and approval-gated**: build only what Drumil has
briefed. Do not scaffold future sections ahead of a design brief.

## Final homepage structure (locked)

The homepage is **Hero → Selected Work → A Little About Me → Contact → Footer**.
That is the complete, approved set — do not add homepage sections.

**Removed and must NOT be reintroduced (Drumil's final decision, 2026-12-05):**

- **"What I Do"** — the four capability rows + interactive preview panel
  (`components/capabilities/*`, `lib/capabilities.ts`, `app/capabilities.css`).
- **"My Approach — Design Meets Engineering"** — the Wireframe / Interface / Code
  transformation (`components/approach/*`, `lib/approach.ts`, `app/approach.css`).

All of the above files were deleted. Selected Work now flows directly into
A Little About Me (each section's own padding provides the break — no spacer or
empty container between them). Do not recreate these sections or a replacement.

---

## Liquid glass is a permanent part of the visual identity

The site has ONE global liquid-glass cursor interaction (an Apple-style
transparent refraction lens that follows the cursor and bends display
typography). It is **approved and locked** — do not redesign, exaggerate, or
re-tune it without an explicit request. Every new section must be designed
*with this interaction in mind*.

**Approved look/behaviour (preserve exactly):** soft organic liquid-glass field,
pure refraction (no visible highlight), subtle magnification, very restrained
chromatic separation, soft edge falloff, eased cursor-follow. The native mouse
cursor must remain visible. Typography must stay crisp and readable; the lens
only bends it locally.

### Architecture (single, persistent, global)

- **One instance only.** `<GlobalGlass/>` (`components/glass/GlobalGlass.tsx`) is
  mounted ONCE in the root layout (`app/layout.tsx`), inside `<MotionProvider>`.
  It persists across route transitions (no restart/flicker). Never mount a
  second glass engine or canvas per section.
- **Renderer:** `lib/glass/GlassLens.ts` — a small custom WebGL2 refraction
  shader (NOT a fluid solver). It refracts a full-viewport "scene" texture.
- **Approved settings:** `lib/glass/approved.ts` (`APPROVED_GLASS`). This is the
  locked look. Do not edit without an explicit request.
- **Layering:** the glass canvas is `position: fixed; inset: 0; z-index: 0;
  pointer-events: none` (styles are inline in `GlobalGlass.tsx` so they never
  depend on CSS compilation). It sits BEHIND page content. It must never block
  clicks, scrolling, text selection, or navigation.
- **Scene = backdrop + registered layers.** The scene is the ivory backdrop
  (`GLASS_BACKDROP`) plus whatever sections register via the registry
  (`lib/glass/glassRegistry.ts`). The lens refracts that scene.

### How a section integrates (the design-system contract)

1. **Section backgrounds are transparent** so the global glass canvas shows
   through (the ivory base comes from `<body>`). See `.hero { background:
   transparent }` in `app/hero.css`.
2. **Register refractable display content** (big display type, hero graphics)
   with `registerGlassLayer(id, painter)` from `lib/glass/glassRegistry.ts`. The
   painter draws into the shared scene canvas in CSS-pixel coordinates (the
   canvas is pre-scaled by DPR, so draw at full device resolution — never at a
   low simulation resolution). Call `markGlassDirty()` when the content changes
   (e.g. animation, rotation) and on resize. Unregister on unmount.
   - Example: `components/hero/HeroGlassLayer.tsx` registers the hero headline.
3. **Hide the DOM copy of registered display content** only while the glass is
   actually rendering it (`glassRendering` from `useMotion()`), so the canvas
   copy (refracted) is what shows. When glass is off, render it crisply in the
   DOM as the fallback. The hero toggles `.hero--fluid` (which sets
   `.hero__headline { opacity: 0 }`) when `glassRendering && entranceDone`.
4. **Crisp foreground UI stays in the DOM, above the glass** (nav, body copy,
   buttons, links). Do NOT register it — it must remain crisp and interactive.
5. **Register only after any entrance animation hands off**, so entrances play
   on the crisp DOM first (see `registerGlass = entranceDone && glassEnabled`).

### Motion controls & fallbacks (global)

- `components/hero/MotionContext.tsx` holds the global state. The MOTION toggle
  controls all non-essential animation AND the glass across the whole site.
- The preference is **persisted to localStorage** (`dm-motion`) and survives
  refresh/navigation.
- `glassEnabled = motionEnabled && !reducedMotion && !isTouch`. The glass is
  OFF for `prefers-reduced-motion`, touch/coarse-pointer devices, and when
  WebGL2 is unavailable — in every case the display type falls back to crisp
  DOM. `glassRendering` reflects whether `<GlobalGlass/>` is actually drawing.

### Performance rules

- Exactly one canvas and one render loop for the whole site.
- The glass loop runs while enabled (the canvas IS the display type, which can
  rotate); scene re-rasterisation is event-driven (dirty / resize / scroll), not
  per-frame.
- Dispose the renderer when the glass is disabled; hide the canvas (opacity 0)
  so no stale frame shows.
- Never add `cursor: none` — the native cursor must stay visible.

### Future: Lenis + GSAP

- When Lenis smooth scrolling is added, call `markGlassDirty()` from the Lenis
  scroll callback so the scene re-rasterises at the scrolled positions (a native
  `scroll` listener already covers non-Lenis scrolling).
- GSAP animations that move registered display content should call
  `markGlassDirty()` on update (as `HeroGlassLayer` does for title rotation).

---

## Dev playgrounds (removed for production)

The `/dev/*` routes (glass / fluid / hero explorers), their `components/dev/*`
components, the vendored `lib/fluid-proven/` engine, the `_backup/custom-fluid/`
archive, and the unused `ogl` dependency were all **deleted during the
production audit** (no shipped code imported them). Do not reintroduce them —
the blue fluid background is a final, permanent removal.

## Gotchas

- Editing a globally-imported CSS file (`app/globals.css`) can leave Turbopack
  serving a stale stylesheet in dev; a hard reload or dev-server restart picks
  it up. Critical overlay layout is inline in `GlobalGlass.tsx` to avoid this.
- Size the glass drawing buffer off `window.innerWidth/Height`, never off the
  canvas's `clientWidth` — reading the element size can feed back into an
  unbounded canvas if CSS hasn't constrained it yet.
- GSAP misreads a CSS `transform: translateY(110%)` as a pixel `y`; set initial
  transform states via `gsap.set`, not CSS the tween must override.
- Don't call `WEBGL_lose_context.loseContext()` in dispose.
