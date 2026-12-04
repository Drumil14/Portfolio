import type { MediaRef } from "./types";

/* ------------------------------------------------------------------ *
 *  Ledger — case-study content.
 *
 *  Its own format: an Apple-style immersive mobile product showcase — a
 *  portrait phone anchored in the viewport while features scroll past it.
 *  Distinct from Orbit (editorial), ApplyFlow (workflow journey) and ForgeUI
 *  (lab bench). Grounded in the ACTUAL repository (github.com/Drumil14/Ledger,
 *  inspected 2026-12-01): verified React Native/Expo screens, Supabase +
 *  repository/DemoStore architecture, deterministic analytics. Nothing invented.
 *
 *  All figures in the spending visualization are explicitly illustrative demo
 *  data — never presented as real user results.
 * ------------------------------------------------------------------ */

export interface LedgerMeta {
  slug: string;
  number: string;
  total: string;
  title: string;
  intro: string;
  role: string;
  category: string;
  tech: string[];
  links: { live?: string | null; github?: string | null };
}

export interface LedgerChapter {
  id: string;
  index: string;
  label: string;
}

/** A principle card in "The Idea". */
export interface IdeaPrinciple {
  title: string;
  body: string;
}

/** A feature chapter in the anchored mobile showcase. */
export interface FeatureChapter {
  id: string;
  index: string;
  name: string;
  title: string;
  blurb: string;
  highlights: string[];
  screen: MediaRef;
}

/** A spending category in the interactive visualization (demo data). */
export interface SpendCategory {
  id: string;
  label: string;
  amount: number;
  /** Share of the demo month, 0–100. */
  pct: number;
  /** Warm, on-brand tone. */
  tone: string;
  note: string;
}

export interface LedgerArchNode {
  id: string;
  label: string;
  detail: string;
  /** 0 = device, 1 = app boundary, 2 = backend/services. */
  tier: number;
  kind: "device" | "app" | "cloud" | "ai" | "local";
}

export interface LedgerArchEdge {
  from: string;
  to: string;
  label?: string;
}

export interface LedgerCaseStudy {
  meta: LedgerMeta;
  chapters: LedgerChapter[];
  heroScreens: MediaRef[];
  idea: { statement: string; lead: string; principles: IdeaPrinciple[] };
  experience: { lead: string; features: FeatureChapter[] };
  visualize: {
    lead: string;
    body: string;
    dataLabel: string;
    total: string;
    categories: SpendCategory[];
  };
  engineering: {
    lead: string;
    body: string;
    nodes: LedgerArchNode[];
    edges: LedgerArchEdge[];
    note: string;
    stack: string[];
  };
  ending: { headline: string; sub: string; backLabel: string };
}

const screen = (file: string, alt: string): MediaRef => ({
  kind: "image",
  src: `/projects/ledger/screens/${file}.webp`,
  alt,
  aspect: "9 / 19.5",
});

export const LEDGER: LedgerCaseStudy = {
  meta: {
    slug: "ledger",
    number: "04",
    total: "04",
    title: "Ledger",
    intro:
      "A personal finance app that makes spending, budgeting and planning easier to understand — fast to log, effortless to read.",
    role: "Mobile Engineering & Product Design",
    category: "Mobile Engineering / Product Design",
    tech: [
      "React Native",
      "Expo",
      "TypeScript",
      "Expo Router",
      "TanStack Query",
      "Supabase",
      "Reanimated",
      "Zod",
    ],
    // Official live demo: the no-login, offline DemoStore entry.
    links: { live: "https://ledger-six-kohl.vercel.app/demo", github: "https://github.com/Drumil14/Ledger" },
  },

  chapters: [
    { id: "overview", index: "01", label: "Overview" },
    { id: "idea", index: "02", label: "The Idea" },
    { id: "experience", index: "03", label: "The Experience" },
    { id: "visualize", index: "04", label: "Visualize Spend" },
    { id: "engineering", index: "05", label: "Engineering" },
  ],

  heroScreens: [
    screen("home", "Ledger home — spending this month, chart and recent transactions"),
    screen("insights", "Ledger insights — category breakdown for the month"),
  ],

  idea: {
    statement: "Understanding your finances should feel effortless.",
    lead: "Most finance apps answer 'how much is left?' with a wall of numbers.",
    principles: [
      {
        title: "One answer per screen",
        body: "Each screen leads with the single thing you came to find — the balance, the category, the budget — before any supporting detail.",
      },
      {
        title: "Log in seconds",
        body: "Adding an expense is the fastest path in the app; a receipt can be scanned instead of typed, so tracking never becomes a chore.",
      },
      {
        title: "Numbers you can trust",
        body: "Every total and projection is a deterministic calculation, not an estimate — the same inputs always produce the same figure.",
      },
    ],
  },

  experience: {
    lead: "Four screens, one continuous product. Scroll to move through Ledger as it moves through a month.",
    features: [
      {
        id: "overview",
        index: "01",
        name: "Financial overview",
        title: "The month at a glance",
        blurb:
          "Home opens on a single spending chart — where the money went this month, read before any list. Tap a slice to drill straight into the transactions behind it.",
        highlights: ["Spending chart on Home", "Drill-down to transactions", "Balance front and centre"],
        screen: screen("home", "Ledger home — the month's spending at a glance"),
      },
      {
        id: "transactions",
        index: "02",
        name: "Transaction management",
        title: "Every expense, in reach",
        blurb:
          "A searchable activity history with full create, edit and delete. Recurring charges are detected and offered for confirmation instead of silently repeating.",
        highlights: ["Full CRUD + search", "Recurring detection", "Scan a receipt to add"],
        screen: screen("transactions", "Ledger activity — searchable transaction history grouped by day"),
      },
      {
        id: "insights",
        index: "03",
        name: "Spending insights",
        title: "Where it actually goes",
        blurb:
          "Insights breaks the month into categories and projects where the pace is heading — the patterns a running list never shows you, computed deterministically.",
        highlights: ["Category breakdowns", "Month-end projections", "Pure-function analytics"],
        screen: screen("insights", "Ledger insights — where the money went, by category"),
      },
      {
        id: "budget",
        index: "04",
        name: "Budget planning",
        title: "Stay ahead of it",
        blurb:
          "A monthly budget with live utilisation, plus local reminders as a threshold approaches — so a limit is a plan you keep, not a surprise at month's end.",
        highlights: ["Monthly budget tracking", "Utilisation progress", "Threshold notifications"],
        screen: screen("budget", "Ledger budget — monthly limit, spent, remaining and utilisation"),
      },
    ],
  },

  visualize: {
    lead: "The interface in miniature: a spending breakdown you can read in a glance, then open up.",
    body:
      "Ledger leads with proportion before precision — the shape of a month first, the exact figures on demand. Select a category to isolate its share.",
    dataLabel: "Illustrative demo data — not real user figures",
    total: "$2,480",
    categories: [
      { id: "housing", label: "Housing", amount: 1100, pct: 44, tone: "#2b2b2b", note: "Rent and utilities — the fixed base of the month." },
      { id: "groceries", label: "Groceries", amount: 420, pct: 17, tone: "#b87333", note: "Everyday essentials, logged as you go or scanned from receipts." },
      { id: "transport", label: "Transport", amount: 300, pct: 12, tone: "#c89b6a", note: "Fuel, transit and rideshare across the month." },
      { id: "dining", label: "Dining", amount: 280, pct: 11, tone: "#9c7850", note: "The category most people underestimate — surfaced early." },
      { id: "subscriptions", label: "Subscriptions", amount: 200, pct: 8, tone: "#7a6a58", note: "Recurring charges detected and grouped, not scattered." },
      { id: "other", label: "Other", amount: 180, pct: 8, tone: "#b7ab98", note: "Everything uncategorised, kept visible rather than hidden." },
    ],
  },

  engineering: {
    lead: "A single app that runs with or without a backend.",
    body:
      "Ledger is built on a repository pattern: the same screens and analytics run against Supabase or an in-memory DemoStore, so the public demo works entirely offline on deterministic data. Select a node to see how the pieces communicate.",
    nodes: [
      {
        id: "app",
        label: "Expo app",
        detail:
          "React Native on Expo with Expo Router for navigation and TanStack Query for server state. Forms use React Hook Form with Zod; motion uses Reanimated.",
        tier: 0,
        kind: "device",
      },
      {
        id: "repo",
        label: "Repository layer",
        detail:
          "One interface, two implementations. Every screen talks to a repository — never to Supabase directly — so the data source is swappable without touching feature code.",
        tier: 1,
        kind: "app",
      },
      {
        id: "demo",
        label: "In-memory DemoStore",
        detail:
          "A deterministic local store behind the same repository interface. The public web demo runs entirely on it — no network, no account, fully reproducible.",
        tier: 1,
        kind: "local",
      },
      {
        id: "analytics",
        label: "Deterministic analytics",
        detail:
          "Monthly totals, category analysis, budget status, projections and recurring patterns are pure TypeScript functions — no AI, covered by the project's test suite.",
        tier: 1,
        kind: "app",
      },
      {
        id: "supabase",
        label: "Supabase · Postgres",
        detail:
          "PostgreSQL with Row Level Security on every user-owned table; the user ID is derived from the authenticated session, so rows are isolated by construction. Sessions are held in Expo SecureStore.",
        tier: 2,
        kind: "cloud",
      },
      {
        id: "edge",
        label: "Edge Function · receipts",
        detail:
          "Receipt scans go camera → Supabase Edge Function → Anthropic Vision → Zod validation → your review. The AI key lives server-side only, the call is rate-limited and fails closed, and AI output is never saved automatically.",
        tier: 2,
        kind: "ai",
      },
    ],
    edges: [
      { from: "app", to: "repo" },
      { from: "repo", to: "demo", label: "demo" },
      { from: "repo", to: "analytics" },
      { from: "repo", to: "supabase", label: "live" },
      { from: "app", to: "edge", label: "scan" },
      { from: "edge", to: "supabase" },
    ],
    note: "Secure by construction: RLS on all user tables, the Anthropic key server-side only, encrypted sessions, and no service-role keys in the client bundle.",
    stack: [
      "React Native",
      "Expo",
      "Expo Router",
      "TypeScript",
      "TanStack Query",
      "React Hook Form + Zod",
      "Reanimated",
      "Supabase (Postgres + RLS)",
      "Anthropic Vision",
      "Expo SecureStore",
      "Jest",
    ],
  },

  ending: {
    headline: "End of selected work",
    sub: "Four products, one throughline — design and engineering kept in the same pair of hands.",
    backLabel: "Back to all projects",
  },
};
