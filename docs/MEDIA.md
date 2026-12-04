# Media Integration Tracker

Complete inventory of every media placeholder across the homepage, the four
case studies, and the About page. Check each box as the real asset is dropped
in and wired up. **All assets are supplied by Drumil — nothing here is
generated.** We integrate **one project at a time, starting with Orbit.**

Nothing is deployed until the full set is in and reviewed.

---

## Conventions

- **UI screenshots** → WebP (or PNG for crisp text). Export at **2× display size** for retina.
- **Motion / screen-recordings** → MP4 (H.264, `yuv420p`) + a poster image (WebP/JPG). WebM (VP9) optional. `MediaFrame` / `MobileFrame` / `ProjectMedia` already handle muted-loop-on-active with a poster.
- **Photos** → WebP or JPG (quality ≈ 82).
- **Logos** → SVG (preferred) or transparent PNG.
- **Résumé** → PDF (Letter/A4).

**To activate a placeholder:** set its `MediaRef` `kind` to `image` / `video`
and add `src` (+ `poster` for video). For Selected Work, push an asset into the
project's `media[]`. For the résumé, flip `resume.available` to `true`.

### Reuse between Selected Work and case studies

The Selected Work reel cover and the matching case-study hero are **both 16:10**
and show the same "product overview" shot. Use **one shared asset per project**
to avoid duplication:

- Store it once at `public/projects/<slug>/cover.*`.
- Reference it from **both** `lib/work/projects.ts` → `media[0].src` **and** the
  case study's `heroMedia.src`.

Items that can share an asset are marked **↔ shared** below.

### Status legend

- `[ ]` — awaiting asset
- `[x]` — asset added **and** wired into the referencing data field
- Paths use `*` where the extension depends on the chosen format (e.g. `.webp`, `.mp4`).

---

## 1 · Homepage

- [x] **Selected Work — Orbit cover** · 16:10 · 1600×1000 · MP4 (H.264) + WebP poster · `public/projects/orbit/cover.mp4` + `cover-poster.webp` → `lib/work/projects.ts` (Orbit `media[]`). Genuine 13.2 s dashboard capture (muted loop). _Not shared with the hero_ — Orbit uses a short cover loop and a separate, longer hero walkthrough (see Orbit note below).
- [x] **Selected Work — ApplyFlow cover** · 16:10 · 1600×1000 · MP4 (H.264) + WebP poster · `public/projects/applyflow/cover.mp4` + `cover-poster.webp` → `projects.ts` (ApplyFlow `media[]`). 11.3 s overview-dashboard loop. _Not shared with hero_ (distinct cover loop + longer hero walkthrough, as with Orbit).
- [x] **Selected Work — ForgeUI cover** · 16:10 · 1600×1000 · MP4 (H.264) + WebP poster · `public/projects/forgeui/cover.mp4` + `cover-poster.webp` → `projects.ts` (ForgeUI `media[]`). 11.0 s cinematic workspace loop. _Not shared with hero_ (distinct cover + longer hero walkthrough).
- [ ] **Selected Work — Ledger cover** · 16:10 · 1600×1000 · WebP or MP4+poster · `public/projects/ledger/cover.*` → `projects.ts` (Ledger `media[]`)
- [ ] **A Little About Me — portrait** · 4:5 · 1000×1250 · WebP/JPG · `public/about/portrait.*` → `lib/aboutMe.ts` (`photo.media`)

> Ledger's Selected Work cover is 16:10 (landscape reel frame), while its case
> study uses portrait phone screens — so it does not share with the case study.
> A 16:10 cover is still needed here (a framed/landscape composition of the app).

---

## 2 · Case Study — Orbit  ✅ complete

`lib/work/case-studies/orbit.ts` · chapter 04 renamed **Design Exploration → Interface & Design System**.
All assets are genuine captures of the live Orbit demo (see `Orbit_Media_Capture.md`
+ `Orbit_Media.zip`). Chapter 04 gallery is now `provisional: false`.

- [x] **Hero** (`heroMedia`) · 16:10 · 1920×1200 · MP4 (H.264) + WebP poster · `public/projects/orbit/hero.mp4` + `hero-poster.webp`. A 27.8 s product walkthrough (Home → Projects → project detail → Tasks → Documents → Home), muted loop. _Distinct from the Selected Work cover_ (a shorter 13.2 s dashboard loop) rather than the shared single asset the convention above anticipated — a tighter cover and a fuller hero read better.
- [x] **Gallery 01 — Product Overview** (`items[0]`, was "Early concepts") · 4:3 · 1600×1200 · WebP · `design/concepts.webp` — home dashboard.
- [x] **Gallery 02 — Workspace Layout** (`items[1]`, replaced the missing "Wireframes" slot) · 4:3 · 1600×1200 · WebP · `design/workspace.webp` — real projects board (no wireframes exist; none fabricated).
- [x] **Gallery 03 — Navigation System** (`items[2]`) · 4:3 · 1600×1200 · WebP · `design/navigation.webp` — sidebar + breadcrumb in context.
- [x] **Gallery 04 — Typography & Hierarchy** (`items[3]`) · 4:3 · 1600×1200 · WebP · `design/type.webp` — Product Roadmap document.
- [x] **Gallery 05 — Dark Mode & Color System** (`items[4]`) · 4:3 · 1600×1200 · WebP · `design/color.webp` — dashboard, dark theme.
- [x] **Gallery 06 — Interactive Components** (`items[5]`) · 4:3 · 1600×1200 · WebP · `design/components.webp` — command palette (⌘K).

---

## 3 · Case Study — ApplyFlow  ✅ complete

`lib/work/case-studies/applyflow.ts`. Genuine captures of the live demo (dark
theme; demo workspace served to anonymous visitors). See `ApplyFlow_Media.zip`
+ its `CAPTURE_REPORT.md`. Opening migrated to the masthead (dominant hero);
the Analyze → Organize → Track → Reflect journey is preserved with enlarged,
clickable visuals; the AI pipeline diagram is unchanged.

- [x] **Hero** (`heroMedia`) · 16:10 · 1920×1200 · MP4 (H.264) + WebP poster · `public/projects/applyflow/hero.mp4` + `hero-poster.webp`. 23.4 s walkthrough (Overview → Analyzer → Applications → Board → Overview). _Distinct from the cover_ (shorter cover loop + fuller hero), not the shared asset the convention anticipated.
- [x] **Workflow — Analyze / Analyzer** (`journey.stages[0].media`) · 16:10 · 1600×1000 · WebP · `workflow/analyze.webp` — saved 88% result (required skills + résumé suggestions).
- [x] **Workflow — Organize / Application record** (`stages[1]`) · 16:10 · 1600×1000 · WebP · `workflow/organize.webp` — applications table.
- [x] **Workflow — Track / Kanban board** (`stages[2]`) · 16:10 · 1600×1000 · WebP · `workflow/track.webp` — board pipeline.
- [x] **Workflow — Reflect / Activity & insights** (`stages[3]`) · 16:10 · 1600×1000 · WebP · `workflow/reflect.webp` — overview dashboard.

---

## 4 · Case Study — ForgeUI  ✅ complete

`lib/work/case-studies/forgeui.ts`. Genuine captures of the live demo (light
theme). See `ForgeUI_Media.zip` + its `CAPTURE_REPORT.md`. Opening migrated to
the masthead (dominant hero). The Transform Bench, Verifier, and architecture
diagram are unchanged (synthetic, in-component).

- [x] **Hero** (`heroMedia`) · 16:10 · 1920×1200 · MP4 (H.264) + WebP poster · `public/projects/forgeui/hero.mp4` + `hero-poster.webp`. 27.6 s walkthrough — workspace → component generation → inspector (Code / Classes / A11y / Props) → responsive preview → the live Verifier (`/demo`, Acme page with violation overlays). _Distinct from the cover_ (shorter cover loop + fuller hero).

> ForgeUI's Transform Bench and Verifier render synthetic artifacts
> (code / tokens / layer trees) in-component — **no media files needed there.**
> Verification *is* demonstrable live at `/demo` and appears in the hero video.

---

## 5 · Case Study — Ledger

`lib/work/case-studies/ledger.ts` — portrait phone screens (9:19.5, e.g. a real
iPhone capture at 1170×2532). Screen recordings (MP4) auto-play only when the
feature is active.

- [ ] **Hero screen — Home** (`heroScreens[0]`) · 9:19.5 · 1170×2532 · PNG/WebP or MP4+poster · `public/projects/ledger/screens/home.*`
- [ ] **Hero screen — Insights** (`heroScreens[1]`) · 9:19.5 · 1170×2532 · PNG/WebP or MP4+poster · `public/projects/ledger/screens/insights.*`
- [ ] **Feature — Financial overview** (`experience.features[0].screen`) · 9:19.5 · 1170×2532 · PNG/WebP or MP4+poster · `public/projects/ledger/screens/overview.*`
- [ ] **Feature — Transaction management** (`features[1]`) · 9:19.5 · 1170×2532 · PNG/WebP or MP4+poster · `public/projects/ledger/screens/transactions.*`
- [ ] **Feature — Spending insights** (`features[2]`) · 9:19.5 · 1170×2532 · PNG/WebP or MP4+poster · `public/projects/ledger/screens/categories.*`
- [ ] **Feature — Budget planning** (`features[3]`) · 9:19.5 · 1170×2532 · PNG/WebP or MP4+poster · `public/projects/ledger/screens/budget.*`

> The Home / overview screens may overlap — reuse one capture across
> `heroScreens[0]` and `features[0]` if they show the same screen.

---

## 6 · About Page

### Photo collection

`lib/about/photos.ts` — set `media` per item. Overlapping personal cluster;
each has its own aspect ratio (`ar`).

- [ ] **`hiking` — "Trail"** · 1.45:1 landscape · 1600×1100 · WebP/JPG · `public/about/photos/hiking.*`
- [ ] **`sand` — "Coast"** · 0.72:1 portrait · 1080×1500 · WebP/JPG · `public/about/photos/sand.*`
- [ ] **`selfie` — "Me"** · 0.78:1 portrait · 1080×1385 · WebP/JPG · `public/about/photos/selfie.*`
- [ ] **`central` — "Summit"** (largest, centre) · 1.5:1 landscape · 1800×1200 · WebP/JPG · `public/about/photos/central.*`
- [ ] **`dog` — "Good boy"** · 0.82:1 · 1080×1317 · WebP/JPG · `public/about/photos/dog.*`
- [ ] **`shades` — "Portrait"** · 0.74:1 portrait · 1080×1460 · WebP/JPG · `public/about/photos/shades.*`

> The 3 stickers (`st-deploy`, `st-mark`, `st-cam`) are decorative glyphs —
> **no media required.**

### Career / Education logos

`lib/about/aboutContent.ts` — set `logo` per `Role` (currently a first-letter
chip fallback).

- [ ] **JetSweat** · 1:1 · SVG or 400×400 · SVG/transparent PNG · `public/about/logos/jetsweat.*`
- [ ] **Prodigy Infotech** · 1:1 · SVG or 400×400 · SVG/PNG · `public/about/logos/prodigy.*`
- [ ] **Code Clause** · 1:1 · SVG or 400×400 · SVG/PNG · `public/about/logos/codeclause.*`
- [ ] **Rutgers University** · 1:1 · SVG or 400×400 · SVG/PNG · `public/about/logos/rutgers.*`
- [ ] **University of Mumbai** · 1:1 · SVG or 400×400 · SVG/PNG · `public/about/logos/mumbai.*`

> The tech-stack icons are intentional letter-chips — **optional** to replace
> with real brand logos later; not blocking.

### Résumé

- [ ] **Résumé download** · PDF (Letter/A4) · `public/drumil-mistry-resume.pdf` → `lib/contact.ts` (flip `resume.available: true`)

---

## Non-media follow-ups (resolve during integration)

- [ ] **LinkedIn URL** — `lib/contact.ts` `LINKEDIN_URL` is a best-guess; confirm the exact profile URL.
- [ ] **Ledger live demo URL** — `lib/work/case-studies/ledger.ts` `meta.links.live` is `null`; add it once available so the live link renders.

---

## Totals

| Area | Placeholders |
| --- | --- |
| Homepage | 5 |
| Orbit | 7 — ✅ complete (cover + hero are distinct recordings) |
| ApplyFlow | 5 — ✅ complete (cover + hero are distinct recordings) |
| ForgeUI | 1 — ✅ complete (cover + hero are distinct recordings) |
| Ledger | 6 |
| About | 12 (6 photos + 5 logos + résumé) |

Unique 16:10 assets are reduced by the **↔ shared** reuse between each
project's Selected Work cover and its case-study hero.
