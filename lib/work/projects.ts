/* ------------------------------------------------------------------ *
 *  Selected Work — centralized project data + media/asset config.
 *
 *  Replace the placeholder media by dropping files into the suggested
 *  directories and listing them under each project's `media` array; the
 *  layout and scroll/animation logic never need to change.
 *
 *    public/projects/orbit/      public/projects/forgeui/
 *    public/projects/applyflow/  public/projects/ledger/
 *
 *  Links: only links with a real URL are rendered — unavailable ones stay
 *  hidden until supplied. Case-study routes are PLANNED (see `route`) but the
 *  pages do not exist yet, so no case-study link is rendered (no broken routes).
 * ------------------------------------------------------------------ */

export type MediaKind = "image" | "video";

export interface ProjectMediaAsset {
  kind: MediaKind;
  /** Path under /public, e.g. "/projects/orbit/cover.mp4". */
  src: string;
  /** Optional poster image for videos (shown before play / when inactive). */
  poster?: string;
  /** Optional alt text for images. */
  alt?: string;
}

export interface ProjectLinks {
  /** Set once a case-study page exists at `route`. Null = hidden for now. */
  caseStudy?: string | null;
  live?: string | null;
  github?: string | null;
}

export interface Project {
  slug: string;
  /** Two-digit display number, e.g. "01". */
  number: string;
  name: string;
  description: string;
  category: string;
  tech: string[];
  links: ProjectLinks;
  /** Planned case-study route (page not built yet). */
  route: string;
  /** Real media assets. Empty → an understated placeholder is shown. */
  media: ProjectMediaAsset[];
}

export const WORK_INTRO = {
  label: "SELECTED WORK",
  count: "04",
  statement:
    "A collection of digital products built at the intersection of design and engineering.",
};

export const PROJECTS: Project[] = [
  {
    slug: "orbit",
    number: "01",
    name: "Orbit",
    description:
      "An AI-powered workspace designed to bring team collaboration, tasks, and communication into one focused environment.",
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
      caseStudy: "/work/orbit",
      live: "https://orbit-rho-nine.vercel.app",
      github: "https://github.com/Drumil14/Orbit-AI-Workspace",
    },
    route: "/work/orbit",
    media: [
      {
        kind: "video",
        src: "/projects/orbit/cover.mp4",
        poster: "/projects/orbit/cover-poster.webp",
        alt: "Orbit workspace dashboard in motion",
      },
    ],
  },
  {
    slug: "applyflow",
    number: "02",
    name: "ApplyFlow",
    description:
      "An AI-assisted job application platform that helps users organize applications, analyze job descriptions, and track their job search.",
    category: "Full-Stack Engineering / AI Product",
    tech: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Zustand", "NextAuth"],
    links: {
      caseStudy: "/work/applyflow",
      live: "https://applyflow-phi.vercel.app",
      github: "https://github.com/Drumil14/ApplyFlow",
    },
    route: "/work/applyflow",
    media: [
      {
        kind: "video",
        src: "/projects/applyflow/cover.mp4",
        poster: "/projects/applyflow/cover-poster.webp",
        alt: "ApplyFlow dashboard overview",
      },
    ],
  },
  {
    slug: "forgeui",
    number: "03",
    name: "ForgeUI",
    description:
      "A developer tool that transforms Figma design information into React and Tailwind components.",
    category: "Developer Tools / Design Engineering",
    tech: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Figma API", "Vitest"],
    links: {
      caseStudy: "/work/forgeui",
      live: "https://forge-ui-theta.vercel.app/",
      github: "https://github.com/Drumil14/ForgeUI",
    },
    route: "/work/forgeui",
    media: [
      {
        kind: "video",
        src: "/projects/forgeui/cover.mp4",
        poster: "/projects/forgeui/cover-poster.webp",
        alt: "ForgeUI workspace — Figma to React components",
      },
    ],
  },
  {
    slug: "ledger",
    number: "04",
    name: "Ledger",
    description:
      "A personal finance application designed to make spending, budgeting, and financial planning easier to understand.",
    category: "Mobile Engineering / Product Design",
    tech: ["React Native", "Expo", "TypeScript", "Supabase"],
    links: { caseStudy: "/work/ledger", live: "https://ledger-six-kohl.vercel.app/demo", github: "https://github.com/Drumil14/Ledger" },
    route: "/work/ledger",
    media: [
      {
        kind: "video",
        src: "/projects/ledger/cover.mp4",
        poster: "/projects/ledger/cover-poster.webp",
        alt: "Ledger — personal finance app screens",
      },
    ],
  },
];
