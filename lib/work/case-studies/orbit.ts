import type { CaseStudy } from "./types";

/* ------------------------------------------------------------------ *
 *  Orbit — case-study content.
 *
 *  Grounded in what is known: the product framing ("An AI-powered
 *  workspace…"), its category, and its stack (Next.js, React, TypeScript,
 *  Tailwind, TanStack Query, Framer Motion). No repository or design files
 *  were available at authoring time, so implementation specifics, feature
 *  interaction details, design artefacts, and architecture are marked
 *  `provisional` / `verified:false` and surfaced as such in the UI. No
 *  metrics, user research, backend, or outcomes are invented.
 * ------------------------------------------------------------------ */

export const ORBIT: CaseStudy = {
  meta: {
    slug: "orbit",
    number: "01",
    total: "04",
    title: "Orbit",
    intro:
      "An AI-powered workspace designed to bring team collaboration, tasks, and communication into one focused environment.",
    role: "Design & Full-Stack Engineering",
    category: "Full-Stack Engineering / Product Design",
    tech: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "TanStack Query",
      "Framer Motion",
    ],
    links: {
      live: "https://orbit-rho-nine.vercel.app",
      github: "https://github.com/Drumil14/Orbit-AI-Workspace",
    },
    next: { number: "02", name: "ApplyFlow", slug: "applyflow", available: true },
  },

  chapters: [
    { id: "overview", index: "01", label: "Overview" },
    { id: "problem", index: "02", label: "The Problem" },
    { id: "product-thinking", index: "03", label: "Product Thinking" },
    { id: "design-exploration", index: "04", label: "Interface & Design System" },
    { id: "engineering", index: "05", label: "Engineering Deep Dive" },
  ],

  heroMedia: {
    kind: "video",
    src: "/projects/orbit/hero.mp4",
    poster: "/projects/orbit/hero-poster.webp",
    label: "Orbit — product walkthrough",
    alt: "Orbit walkthrough: dashboard, projects, project detail, tasks, and documents",
    aspect: "16 / 10",
  },

  overview: {
    lead: "A single surface for the way teams actually work.",
    body: [
      "Orbit brings collaboration, tasks, and communication into one focused environment — treating them as one continuous flow of work rather than three apps to stitch together.",
      "Not an all-in-one that does many things adequately, but a calm, opinionated surface where the next action is always obvious.",
    ],
  },

  problem: {
    statement: "Work happens everywhere. Context shouldn't.",
    lead: "Modern teams don't lack tools. They lack a place where the tools agree with each other.",
    body: [
      "A single piece of work is rarely contained in one app — decided in a chat, tracked in another tool, documented in a third. The work is fine; the context around it is fragmented, and every jump between tools is a context switch that quietly accumulates across a day.",
      "Orbit's position is simple: collaboration, tasks, and communication aren't separate problems that sit near each other — they're three views of the same work. Keep them in one place and context never has to be rebuilt.",
    ],
    fragments: [
      { id: "chat", label: "Chat threads" },
      { id: "tasks", label: "Task trackers" },
      { id: "docs", label: "Documents" },
      { id: "status", label: "Status updates" },
      { id: "meetings", label: "Meeting notes" },
    ],
    unifiedLabel: "One workspace",
  },

  productThinking: {
    lead: "Every structural decision serves one idea: reduce the distance between a thought and the work it belongs to.",
    body: [
      "Unification is only useful if it doesn't mean clutter. The hard part is giving collaboration, tasks, and communication a shared hierarchy so they stay legible as they overlap — Orbit is built around that hierarchy, not a feature list. Select an area to see how.",
    ],
    areas: [
      {
        id: "workspace",
        label: "Workspace",
        summary: "The container that gives everything else a shared context.",
        detail:
          "The workspace is the organising principle, not a dashboard. It defines the boundary a team shares, so a task, a message, and a document can all refer to the same context without the user re-stating it. Everything below inherits from here.",
      },
      {
        id: "tasks",
        label: "Tasks",
        summary: "Work made explicit, close to where it was decided.",
        detail:
          "Tasks are treated as first-class objects that can be created from the moment a decision is made, rather than re-entered later in a separate tool. The information hierarchy keeps a task connected to the conversation and the people it came from.",
      },
      {
        id: "collaboration",
        label: "Collaboration",
        summary: "Shared surfaces where work is made together, not just reported.",
        detail:
          "Collaboration is the connective tissue between tasks and communication. The design question here is restraint: how much shared state to show at once so a team feels aligned without the interface becoming a feed of noise.",
      },
      {
        id: "communication",
        label: "Communication",
        summary: "Conversation kept adjacent to the work it concerns.",
        detail:
          "Communication lives beside tasks and documents instead of in a separate inbox, so the thread that produced a decision stays attached to the decision. The balance to strike is presence without interruption.",
      },
      {
        id: "ai",
        label: "AI assistance",
        summary: "Leverage applied where it removes genuine friction.",
        detail:
          "AI is positioned as assistance over the shared context Orbit already holds — summarising, drafting, and surfacing what matters — rather than as a separate chatbot bolted onto the side.",
        ai: "Because the workspace already unifies collaboration, tasks, and communication, AI has a coherent context to reason over. That is the real argument for unification: it makes meaningful assistance possible instead of shallow.",
      },
    ],
  },

  designExploration: {
    lead: "The shipped interface, shown at the scale it was designed for.",
    provisional: false,
    items: [
      {
        id: "overview",
        title: "Product Overview",
        annotation: "The home surface — one calm view of the day, synthesised from the workspace.",
        layout: "full",
        media: {
          kind: "image",
          src: "/projects/orbit/design/concepts.webp",
          alt: "Orbit home dashboard with brief, focus, and pinned projects",
          aspect: "4 / 3",
        },
      },
      {
        id: "workspace",
        title: "Workspace Layout",
        annotation:
          "Every project in one place — a persistent spine, one focused column, and a context rail. The frame each screen inherits.",
        layout: "split",
        media: {
          kind: "image",
          src: "/projects/orbit/design/workspace.webp",
          alt: "Orbit projects board with summary stats and project cards",
          aspect: "4 / 3",
        },
      },
      {
        id: "navigation",
        title: "Navigation System",
        annotation: "One model across the workspace, so every area shares a single map.",
        layout: "annotated",
        notes: [
          "Persistent sidebar of primary areas",
          "Favourites and pinned projects",
          "Breadcrumbs keep your place",
        ],
        media: {
          kind: "image",
          src: "/projects/orbit/design/navigation.webp",
          alt: "Orbit sidebar navigation, favourites, and breadcrumb in context",
          aspect: "4 / 3",
        },
      },
      {
        id: "type",
        title: "Typography & Hierarchy",
        annotation: "Weight and scale carry the hierarchy — no colour, no ornament.",
        layout: "details",
        media: {
          kind: "image",
          src: "/projects/orbit/design/type.webp",
          alt: "Orbit document showing typographic hierarchy",
          aspect: "4 / 3",
        },
        extras: [
          {
            kind: "image",
            src: "/projects/orbit/design/type-detail-a.webp",
            alt: "Document title, subtitle, and byline",
            aspect: "1760 / 500",
          },
          {
            kind: "image",
            src: "/projects/orbit/design/type-detail-b.webp",
            alt: "Section heading with list items",
            aspect: "1640 / 500",
          },
        ],
      },
      {
        id: "color",
        title: "Dark Mode & Color System",
        annotation: "A near-neutral system where colour means status, not decoration.",
        layout: "dark",
        media: {
          kind: "image",
          src: "/projects/orbit/design/color.webp",
          alt: "Orbit dashboard in dark mode showing the colour system",
          aspect: "4 / 3",
        },
      },
      {
        id: "components",
        title: "Interactive Components",
        annotation: "⌘K — the primary way to move through Orbit.",
        layout: "focus",
        media: {
          kind: "image",
          src: "/projects/orbit/design/components.webp",
          alt: "Orbit command palette open over the dashboard",
          aspect: "4 / 3",
        },
        extras: [
          {
            kind: "image",
            src: "/projects/orbit/design/components-detail.webp",
            alt: "Orbit command palette with search and results",
            aspect: "1192 / 408",
          },
        ],
      },
    ],
  },

  engineering: {
    lead: "The engineering goal mirrors the product goal: keep one surface responsive while shared, changing data moves through it. The stack and data model below are verified against the Orbit source.",
    architecture: {
      provisional: false,
      note:
        "Verified against the Orbit source. Orbit runs entirely in the browser: the UI and interaction layers talk to a Promise-based data-access layer over seed data and localStorage. There is no production backend yet — that boundary is drawn deliberately, so a real API can replace local persistence without rewriting components.",
      nodes: [
        { id: "client", label: "Client", role: "The browser surface a team interacts with.", tier: 0 },
        {
          id: "next",
          label: "Next.js App Router",
          role: "Routing, server rendering, and the boundary between server and client components.",
          tech: ["Next.js"],
          tier: 1,
        },
        {
          id: "ui",
          label: "React UI layer",
          role: "Composable, typed components for the workspace, tasks, collaboration, and communication surfaces.",
          tech: ["React", "TypeScript", "Tailwind CSS"],
          tier: 2,
        },
        {
          id: "motion",
          label: "Interaction layer",
          role: "Animation and transitions that make state changes feel like direct manipulation.",
          tech: ["Framer Motion"],
          tier: 2,
        },
        {
          id: "query",
          label: "Server-state cache",
          role: "Fetching, caching, and reconciling shared data so the UI stays in sync without redundant requests.",
          tech: ["TanStack Query"],
          tier: 3,
        },
        {
          id: "data",
          label: "Data-access layer",
          role: "Promise-based data-access functions over seed data and browser localStorage. Async by design, so a real backend can drop in behind the same interface without touching the UI.",
          tech: ["localStorage"],
          tier: 4,
        },
      ],
      edges: [
        { from: "client", to: "next" },
        { from: "next", to: "ui" },
        { from: "next", to: "query" },
        { from: "ui", to: "motion" },
        { from: "ui", to: "query" },
        { from: "query", to: "data" },
      ],
    },
    areas: [
      {
        id: "frontend",
        title: "Frontend architecture",
        body: [
          "The app is organised around the product's surfaces — workspace, projects, tasks, documents, calendar — not technical layers, each composed from small, typed components on a shared Base UI / shadcn foundation. TypeScript makes the domain explicit so those surfaces can refer to the same task or project safely; React Hook Form with Zod guards every input, cmdk powers the ⌘K command palette, and TanStack Query manages the async data-access layer so views stay in sync without redundant work. Next.js's App Router draws the server/client boundary; Tailwind keeps one component language.",
        ],
      },
      {
        id: "interaction",
        title: "Interaction engineering",
        body: [
          "Motion is functional, not decorative — transitions preserve continuity so the app reads as one connected surface rather than a reload. Framer Motion drives them so state changes feel like direct manipulation, and next-themes carries a full light and dark system across every surface.",
        ],
      },
    ],
  },
};
