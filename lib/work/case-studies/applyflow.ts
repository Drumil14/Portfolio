import type { CaseStudyMeta, Chapter, MediaRef } from "./types";

/* ------------------------------------------------------------------ *
 *  ApplyFlow — case-study content.
 *
 *  Its own format (a scroll-driven workflow journey), NOT Orbit's template.
 *  Grounded in the ACTUAL repository (github.com/Drumil14/ApplyFlow, inspected
 *  2026-11-30): verified stack, data model, AI pipeline and features. Because
 *  it is verified, nothing here is marked provisional.
 * ------------------------------------------------------------------ */

export interface JourneyStage {
  id: string;
  index: string;
  name: string;
  oneLiner: string;
  body: string;
  media: MediaRef;
  /** Optional chips (e.g. the analyzer's deterministic outputs). */
  chips?: { label: string; items: string[] }[];
}

export type PipeKind = "input" | "process" | "decision" | "external" | "muted" | "output";

export interface PipeNode {
  id: string;
  label: string;
  detail?: string;
  kind: PipeKind;
}

export interface EngNote {
  title: string;
  body: string;
}

export interface ApplyFlowCaseStudy {
  meta: CaseStudyMeta;
  chapters: Chapter[];
  heroMedia: MediaRef;
  overview: { lead: string; body: string[] };
  journey: { lead: string; stages: JourneyStage[] };
  engineering: {
    lead: string;
    pipelineCaption: string;
    pipeline: PipeNode[];
    notes: EngNote[];
    stack: string[];
  };
}

export const APPLYFLOW: ApplyFlowCaseStudy = {
  meta: {
    slug: "applyflow",
    number: "02",
    total: "04",
    title: "ApplyFlow",
    intro:
      "AI-assisted job-application tracking with transparent résumé matching — deterministic where it can be, AI where it adds genuine insight.",
    role: "Design & Full-Stack Engineering",
    category: "Full-Stack Engineering / AI Product",
    tech: [
      "Next.js",
      "TypeScript",
      "PostgreSQL",
      "Prisma",
      "NextAuth",
      "TanStack Query",
      "Zustand",
      "Anthropic (Claude)",
      "Upstash Redis",
      "Tailwind CSS",
    ],
    links: {
      live: "https://applyflow-phi.vercel.app",
      github: "https://github.com/Drumil14/ApplyFlow",
    },
    next: { number: "03", name: "ForgeUI", slug: "forgeui", available: false },
  },

  chapters: [
    { id: "overview", index: "01", label: "Overview" },
    { id: "workflow", index: "02", label: "The Workflow" },
    { id: "engineering", index: "03", label: "Under the Hood" },
  ],

  heroMedia: {
    kind: "video",
    src: "/projects/applyflow/hero.mp4",
    poster: "/projects/applyflow/hero-poster.webp",
    label: "ApplyFlow — product walkthrough",
    alt: "ApplyFlow walkthrough: overview, analyzer, applications, and board",
    aspect: "16 / 10",
  },

  overview: {
    lead: "Most job-search tools return a vague match percentage. ApplyFlow shows its work.",
    body: [
      "Job seekers juggle dozens of applications and get an opaque AI score with no reasoning behind it. ApplyFlow takes the opposite position: compute what can be computed, and reserve AI for what only AI can add.",
      "The match is deterministic and explainable — the skills you have, the ones the role wants, a seniority read. Claude layers on the qualitative judgement a keyword match can't. You always see which part is which.",
    ],
  },

  journey: {
    lead: "Follow one role from a pasted description to a tracked application.",
    stages: [
      {
        id: "analyze",
        index: "01",
        name: "Analyze",
        oneLiner: "Paste a job description, pick a résumé.",
        body: "A deterministic matcher runs first — matched skills, missing skills and a seniority read — so the score is something you can see the reasoning behind. Claude then adds the layer a keyword match can't: a plain summary, honest strengths and gaps, concrete résumé suggestions, and likely interview topics.",
        chips: [
          { label: "Deterministic", items: ["Matched skills", "Missing skills", "Seniority"] },
          { label: "From Claude", items: ["Strengths", "Gaps", "Résumé tips", "Interview topics"] },
        ],
        media: {
          kind: "image",
          src: "/projects/applyflow/workflow/analyze.webp",
          alt: "Analyzer result — 88% match with required skills and résumé suggestions",
          aspect: "16 / 10",
        },
      },
      {
        id: "organize",
        index: "02",
        name: "Organize",
        oneLiner: "The role becomes an application.",
        body: "The analyzed role is saved as a structured record — company, role, status, priority, salary range, deadline, recruiter — and linked to the exact résumé version it was matched against, so the context never drifts.",
        media: {
          kind: "image",
          src: "/projects/applyflow/workflow/organize.webp",
          alt: "Applications list — roles, status, deadlines, and compensation",
          aspect: "16 / 10",
        },
      },
      {
        id: "track",
        index: "03",
        name: "Track",
        oneLiner: "Move it across the board.",
        body: "A drag-and-drop Kanban board moves applications through their stages. Status lives on the record itself, so the board and the list are two views of one source of truth rather than two copies to reconcile.",
        media: {
          kind: "image",
          src: "/projects/applyflow/workflow/track.webp",
          alt: "Kanban board — applications across Applied, OA, Interview, Final round, Offer, Rejected",
          aspect: "16 / 10",
        },
      },
      {
        id: "reflect",
        index: "04",
        name: "Reflect",
        oneLiner: "See the search, not just the jobs.",
        body: "An activity log and a weekly chart turn individual applications into momentum you can read — where the search is active, and where it is quietly stalling.",
        media: {
          kind: "image",
          src: "/projects/applyflow/workflow/reflect.webp",
          alt: "Overview dashboard — pipeline, conversion, deadlines, and activity",
          aspect: "16 / 10",
        },
      },
    ],
  },

  engineering: {
    lead: "The real engineering is making an AI feature trustworthy, affordable, and graceful when the model isn't there.",
    pipelineCaption:
      "The analysis pipeline — deterministic where it can be, AI where it adds genuine insight, and safe when the model is unavailable. Select a node for the reasoning.",
    pipeline: [
      { id: "input", label: "Résumé + job description", kind: "input" },
      {
        id: "match",
        label: "Deterministic matcher",
        detail:
          "Matched skills, missing skills and a seniority signal are computed from the two inputs — explainable, and always available even if the AI isn't.",
        kind: "process",
      },
      {
        id: "limit",
        label: "Rate limiter",
        detail:
          "Anthropic is a paid API, so public analyses are capped with Upstash Redis: 5 per identifier per 24-hour window. Identifiers are hashed; no résumé or job-description content is stored.",
        kind: "decision",
      },
      {
        id: "ai",
        label: "Claude — structured output",
        detail:
          "When allowed, Anthropic returns JSON against a fixed schema: summary, strengths, gaps, résumé suggestions and interview topics.",
        kind: "external",
      },
      {
        id: "validate",
        label: "Zod validation",
        detail:
          "The parsed response is re-validated with Zod and array lengths are clamped, so a malformed or runaway model response can't reach — or flood — the UI.",
        kind: "process",
      },
      {
        id: "skip",
        label: "Skip AI (fail closed)",
        detail:
          "Over the limit, or if Redis is unavailable, ApplyFlow fails closed: the paid call is skipped and the deterministic match still shows. The product never breaks because the model is down.",
        kind: "muted",
      },
      { id: "ui", label: "Result", kind: "output" },
    ],
    notes: [
      {
        title: "Deterministic first",
        body: "The score is computed before any model is called, so the core result is explainable and always available. AI is additive, never the source of truth.",
      },
      {
        title: "Trusted, bounded output",
        body: "Structured outputs plus Zod validation and array clamping keep the model inside a contract — the UI only ever renders a shape it expects.",
      },
      {
        title: "State & data",
        body: "TanStack Query owns server state (applications, analyses, résumés); Zustand holds local UI. NextAuth + Prisma on PostgreSQL handle identity and the data model; a Storybook library keeps the UI consistent.",
      },
    ],
    stack: [
      "Next.js App Router",
      "TypeScript",
      "PostgreSQL + Prisma",
      "NextAuth",
      "Anthropic (Claude)",
      "Upstash Redis",
      "TanStack Query",
      "Zustand",
      "Recharts",
      "Storybook",
    ],
  },
};
