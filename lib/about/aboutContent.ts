/* ------------------------------------------------------------------ *
 *  About page — content.
 *
 *  Centralised so copy, roles and the tech stack are easy to edit without
 *  touching layout. Structure follows the reference: an editorial headline, a
 *  centre-offset biography column, compact career + education lists, and a
 *  categorised tech stack.
 * ------------------------------------------------------------------ */

export const ABOUT = {
  eyebrow: "About",
  headline: "I'm Drumil, a design-minded software engineer based in New Jersey.",

  bio: [
    "My background is in electrical and computer engineering, but my interests extend beyond writing code. I'm drawn to the intersection of design, technology, and the small details that shape how people experience digital products.",
    "I enjoy exploring ideas visually, experimenting with interactions, and turning concepts into functional software. I'm particularly interested in frontend engineering, full-stack development, design systems, and AI-powered products.",
    "Outside of building software, I enjoy gaming, watching movies and series, cooking, and exploring new ideas.",
  ],

  wordmark: "Drumil Mistry",
};

export interface Role {
  org: string;
  position: string;
  dates: string;
  /** Extra detail below the dates (e.g. GPA). */
  meta?: string;
  /** Logo path under /public (reserved; neutral placeholder until supplied). */
  logo?: string;
}

export const CAREER: { title: string; entries: Role[] } = {
  title: "Career",
  entries: [
    { org: "JetSweat", position: "Design Engineer Intern", dates: "Nov 2025 — Jan 2026" },
    { org: "Prodigy Infotech", position: "Frontend Developer Intern", dates: "Sep 2023 — Oct 2023" },
    { org: "Code Clause", position: "Frontend Developer Intern", dates: "Dec 2022 — Jan 2023" },
  ],
};

export const EDUCATION: { title: string; entries: Role[] } = {
  title: "Education",
  entries: [
    {
      org: "Rutgers University",
      position: "M.S. Electrical & Computer Engineering",
      dates: "Aug 2024 — May 2026",
      meta: "GPA 3.75 / 4.00",
    },
    {
      org: "University of Mumbai",
      position: "B.E. Electronics & Telecommunication Engineering",
      dates: "Aug 2020 — May 2024",
    },
  ],
};

export interface TechGroup {
  label: string;
  items: string[];
}

export const TECH_STACK: { title: string; groups: TechGroup[] } = {
  title: "Tech stack",
  groups: [
    { label: "Design", items: ["Figma"] },
    { label: "Frontend", items: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "Framer Motion"] },
    { label: "Backend & Database", items: ["Node.js", "Python", "PostgreSQL", "Prisma", "Supabase"] },
    { label: "Mobile", items: ["React Native", "Expo"] },
    { label: "AI & Development Tools", items: ["Claude Code", "Codex", "ChatGPT", "GitHub", "VS Code"] },
    { label: "Deployment", items: ["Vercel"] },
  ],
};

/** About-page navigation — cross-page links (the page lives at /about). */
export const ABOUT_NAV = [
  { label: "Work", href: "/#work" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/#contact" },
] as const;
