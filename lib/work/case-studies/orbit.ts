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
    links: { live: null, github: null },
    next: { number: "02", name: "ApplyFlow", slug: "applyflow", available: true },
  },

  chapters: [
    { id: "overview", index: "01", label: "Overview" },
    { id: "problem", index: "02", label: "The Problem" },
    { id: "product-thinking", index: "03", label: "Product Thinking" },
    { id: "design-exploration", index: "04", label: "Design Exploration" },
    { id: "engineering", index: "05", label: "Engineering Deep Dive" },
  ],

  heroMedia: {
    kind: "placeholder",
    label: "Orbit — product overview",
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
    lead: "The interface earned its restraint. These frames trace how the composition settled on calm over density.",
    provisional: true,
    items: [
      {
        id: "concepts",
        title: "Early concepts",
        annotation:
          "First directions tested how much of the workspace to show at once. The denser options read as powerful but anxious; the quieter ones read as focused.",
        media: { kind: "placeholder", label: "Early concepts", aspect: "4 / 3" },
      },
      {
        id: "wireframes",
        title: "Wireframes",
        annotation:
          "Low-fidelity layouts resolved the core tension: a persistent spine for navigation, a single focused column for the work itself.",
        media: { kind: "placeholder", label: "Wireframes", aspect: "4 / 3" },
      },
      {
        id: "navigation",
        title: "Navigation patterns",
        annotation:
          "Explorations in how tasks, collaboration, and communication share one navigation model without each demanding its own mental map.",
        media: { kind: "placeholder", label: "Navigation patterns", aspect: "4 / 3" },
      },
      {
        id: "type",
        title: "Typography & hierarchy",
        annotation:
          "A single sans-serif family, carrying hierarchy through weight and scale rather than through colour or ornament.",
        media: { kind: "placeholder", label: "Typography", aspect: "4 / 3" },
      },
      {
        id: "color",
        title: "Colour system",
        annotation:
          "A near-neutral system so status and emphasis stay legible, with colour reserved for meaning instead of decoration.",
        media: { kind: "placeholder", label: "Colour system", aspect: "4 / 3" },
      },
      {
        id: "components",
        title: "Component designs",
        annotation:
          "The task, message, and document surfaces designed as a consistent component language so composition feels like one product.",
        media: { kind: "placeholder", label: "Components", aspect: "4 / 3" },
      },
    ],
  },

  engineering: {
    lead: "The engineering goal mirrors the product goal: keep one surface responsive while shared, changing data moves through it. This reflects the known stack; specifics marked provisional await the Orbit source.",
    architecture: {
      provisional: true,
      note:
        "Representative architecture for Orbit's known stack. The data layer and any backend services are intentionally left unconfirmed rather than invented — this diagram will be corrected against the repository.",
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
          label: "Data source",
          role: "The API / data layer Orbit reads from and writes to. Left unconfirmed pending source — not fabricated.",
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
          "The app is organised around the product's surfaces — workspace, tasks, collaboration, communication — not technical layers. Each is composed from small, typed, reusable components, and TypeScript makes the shared domain explicit so three surfaces can refer to the same task safely. Next.js's App Router draws the server/client boundary; Tailwind keeps one consistent component language.",
        ],
        provisional: true,
      },
      {
        id: "interaction",
        title: "Interaction engineering",
        body: [
          "Motion is functional, not decorative — transitions preserve continuity so the app reads as one connected surface rather than a reload. Framer Motion drives them on transform and opacity only, kept off the main thread, with reduced-motion honoured and responsive behaviour that reduces the interface rather than merely rescaling it.",
        ],
        provisional: true,
      },
    ],
  },
};
