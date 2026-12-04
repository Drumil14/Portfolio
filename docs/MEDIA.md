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
- [x] **Selected Work — Ledger cover** · 16:10 · 1600×1000 · MP4 (H.264) + WebP poster · `public/projects/ledger/cover.mp4` + `cover-poster.webp` → `projects.ts` (Ledger `media[]`). A landscape two-phone composition (Home + Insights, live scroll) on warm ivory — 14.4 s loop.
- [x] **A Little About Me — portrait** · 4:5 · 1122×1402 · WebP · `public/about/portrait.webp` → `lib/aboutMe.ts` (`photo.media`). Supplied professional headshot (native 4:5 → fills the frame with no distortion); natural colors, ICC profile retained, no private EXIF/XMP.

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

## 5 · Case Study — Ledger  ✅ complete

`lib/work/case-studies/ledger.ts` — portrait phone screens captured at native
**1170×2532** from the live Expo **web demo** (`ledger-six-kohl.vercel.app/demo`),
which runs entirely on the in-memory DemoStore (no account, no Supabase). See
`Ledger_Media.zip` + its `CAPTURE_REPORT.md`. The approved immersive showcase and
scroll-driven transitions are unchanged; stills are used for maximum sharpness.

- [x] **Hero screen — Home** (`heroScreens[0]`) · 9:19.5 · 1170×2532 · WebP · `screens/home.webp`
- [x] **Hero screen — Insights** (`heroScreens[1]`) · 9:19.5 · 1170×2532 · WebP · `screens/insights.webp`
- [x] **Feature — Financial overview** (`features[0]`) · 9:19.5 · 1170×2532 · WebP · reuses `screens/home.webp` (same Home screen)
- [x] **Feature — Transaction management** (`features[1]`) · 9:19.5 · 1170×2532 · WebP · `screens/transactions.webp`
- [x] **Feature — Spending insights** (`features[2]`) · 9:19.5 · 1170×2532 · WebP · reuses `screens/insights.webp`
- [x] **Feature — Budget planning** (`features[3]`) · 9:19.5 · 1170×2532 · WebP · `screens/budget.webp`

> Four distinct native-resolution screens (home, transactions, insights, budget);
> Home and Insights are reused across the hero and showcase as the spec allows.
> **Blocker note:** no Android/iOS simulator was available on this machine (no
> SDK / adb / Java), so captures were taken from the official Expo **web** build
> of the app — the genuine product, not a mock.

---

## 6 · About Page

### Photo collection

`lib/about/photos.ts` — `media` set per item. Overlapping personal cluster;
each uses its **native aspect ratio** (`ar`), so `object-fit: cover` fills the
frame with no real crop — full, undistorted photos both at rest and when
expanded. All six are supplied originals (natural colors, ICC profile retained,
no private EXIF/XMP). The old placeholder IDs (`hiking`/`sand`/`selfie`/`central`/
`dog`/`shades`) were replaced with photo-named IDs below.

- [x] **`winter` — "Snow day"** (dominant, centre) · 3:4 portrait · 1536×2048 · WebP · `public/about/photos/winter.webp`
- [x] **`cafe` — "A moment away from the screen"** (left support) · 3:4 portrait · 1086×1448 · WebP · `public/about/photos/cafe.webp`
- [x] **`nyc-skyline` — "City lights"** (right support) · 9:16 portrait · 1152×2048 · WebP · `public/about/photos/nyc-skyline.webp`
- [x] **`autumn` — "Autumn colors"** (top-left accent) · 3:4 portrait · 1536×2048 · WebP · `public/about/photos/autumn.webp`
- [x] **`empire-state` — "New York after dark"** (top-right accent) · 9:16 portrait · 1152×2048 · WebP · `public/about/photos/empire-state.webp`
- [x] **`ramen` — "Good food"** (bottom accent) · 9:16 portrait · 1152×2048 · WebP · `public/about/photos/ramen.webp`

> The 3 stickers (`st-deploy`, `st-mark`, `st-cam`) are decorative glyphs —
> **no media required.** They were repositioned into the gaps of the new layout.

### Career / Education logos

`lib/about/aboutContent.ts` — `logo` set per `Role`. Rendered in a fixed-width
left-aligned logo rail (`.ab-list__logo`, 46×26) so square emblems and wider
wordmarks both sit without stretch/clip and every org name stays aligned;
transparent (no chip) behind real logos. All assets stored locally, authentic,
unaltered.

- [x] **JetSweat** · "JETSWEAT" wordmark · 666×109 · transparent PNG · `public/about/logos/jetsweat.png` — the official JETSWEAT wordmark (bold black), isolated from the current "RituWell by JETSWEAT" lockup (jetsweatfitness.com). Chosen over the jetsweat.io "JETSWEAT Enterprise" lockup for legibility: single bold line, high contrast on off-white, no tagline/droplet clutter.
- [x] **Prodigy Infotech** · bulb brand icon · SVG · `public/about/logos/prodigy-infotech.svg` — official Prodigy InfoTech mark (blue #3A8EFF) from prodigyinfotech.dev. The full wordmark is white-on-dark (invisible on ivory), so the brand's blue bulb icon is used for high contrast on the off-white background.
- [ ] **Code Clause** · first-letter fallback ("C") — **official logo unavailable**: codeclause.com is offline (Cloudflare 526), no Wayback capture, GitHub shows only a default identicon. Not fabricated; drop in `public/about/logos/code-clause.*` + set `logo` if an authentic asset surfaces.
- [x] **Rutgers University** · block "R" (official scarlet #CC0033) · SVG · `public/about/logos/rutgers.svg` — Wikimedia Commons.
- [x] **University of Mumbai** · coat of arms emblem · SVG (314×317) · `public/about/logos/university-of-mumbai.svg` — Wikimedia (official heraldic emblem).

### Tech-stack logos

`lib/about/aboutContent.ts` (`TECH_STACK`, each item has an `icon` slug) →
rendered in `.ab-tech__icon--logo` (chip chrome dropped; 1.5em box, consistent
size/alignment). Stored locally under `public/about/logos/tech/<slug>.svg`.
Source: **Devicon** "original" full-colour marks where available, else **Simple
Icons** recoloured to the brand's official hex. All 20 integrated ✅:

- Devicon (original brand colours): figma, react, nextjs, typescript, javascript,
  tailwindcss, nodejs, python, postgresql, prisma, supabase, reactnative (react),
  expo, github, vscode, vercel.
- Simple Icons (brand hex): framermotion (Framer #0055FF), claude (#D97757),
  codex + chatgpt (OpenAI mark #000000).

### Résumé

- [x] **Résumé download** · PDF · `public/drumil-mistry-resume.pdf` (40 KB) → `lib/contact.ts` (`resume.available: true`). Rendered as a `download` link in the Contact section + footer.

---

## Non-media follow-ups (resolve during integration)

- [x] **LinkedIn URL** — confirmed `https://www.linkedin.com/in/drumilmistry` (matches the résumé header); set in `lib/contact.ts`.
- [x] **Ledger live demo URL** — `https://ledger-six-kohl.vercel.app/demo` (no-login offline demo) wired in both `lib/work/projects.ts` and `lib/work/case-studies/ledger.ts`.
- **Calendly** — kept as-is per Drumil; the `/30min` slug resolves to a 15-minute meeting (intended).

---

## Totals

| Area | Placeholders |
| --- | --- |
| Homepage | 5 — portrait ✅ (4 Selected Work covers + portrait) |
| Orbit | 7 — ✅ complete (cover + hero are distinct recordings) |
| ApplyFlow | 5 — ✅ complete (cover + hero are distinct recordings) |
| ForgeUI | 1 — ✅ complete (cover + hero are distinct recordings) |
| Ledger | 6 — ✅ complete (4 native screens + 16:10 cover) |
| About | 6 photos ✅ · career/education logos 4/5 ✅ (Code Clause unavailable) · 20/20 tech logos ✅ · résumé pending |

Unique 16:10 assets are reduced by the **↔ shared** reuse between each
project's Selected Work cover and its case-study hero.
