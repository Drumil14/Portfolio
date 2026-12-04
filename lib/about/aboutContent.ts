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
    { org: "JetSweat", position: "Design Engineer Intern", dates: "Nov 2025 — Jan 2026", logo: "/about/logos/jetsweat.png" },
    { org: "Prodigy Infotech", position: "Frontend Developer Intern", dates: "Sep 2023 — Oct 2023", logo: "/about/logos/prodigy-infotech.svg" },
    // Code Clause: official logo unavailable (site offline) — first-letter fallback.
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
      logo: "/about/logos/rutgers.svg",
    },
    {
      org: "University of Mumbai",
      position: "B.E. Electronics & Telecommunication Engineering",
      dates: "Aug 2020 — May 2024",
      logo: "/about/logos/university-of-mumbai.svg",
    },
  ],
};

export interface TechItem {
  name: string;
  /** Icon slug under /about/logos/tech/<icon>.svg (official brand marks). */
  icon?: string;
}

export interface TechGroup {
  label: string;
  items: TechItem[];
}

export const TECH_STACK: { title: string; groups: TechGroup[] } = {
  title: "Tech stack",
  groups: [
    { label: "Design", items: [{ name: "Figma", icon: "figma" }] },
    {
      label: "Frontend",
      items: [
        { name: "React", icon: "react" },
        { name: "Next.js", icon: "nextjs" },
        { name: "TypeScript", icon: "typescript" },
        { name: "JavaScript", icon: "javascript" },
        { name: "Tailwind CSS", icon: "tailwindcss" },
        { name: "Framer Motion", icon: "framermotion" },
      ],
    },
    {
      label: "Backend & Database",
      items: [
        { name: "Node.js", icon: "nodejs" },
        { name: "Python", icon: "python" },
        { name: "PostgreSQL", icon: "postgresql" },
        { name: "Prisma", icon: "prisma" },
        { name: "Supabase", icon: "supabase" },
      ],
    },
    {
      label: "Mobile",
      items: [
        { name: "React Native", icon: "reactnative" },
        { name: "Expo", icon: "expo" },
      ],
    },
    {
      label: "AI & Development Tools",
      items: [
        { name: "Claude Code", icon: "claude" },
        { name: "Codex", icon: "codex" },
        { name: "ChatGPT", icon: "chatgpt" },
        { name: "GitHub", icon: "github" },
        { name: "VS Code", icon: "vscode" },
      ],
    },
    { label: "Deployment", items: [{ name: "Vercel", icon: "vercel" }] },
  ],
};

/** About-page navigation — cross-page links (the page lives at /about). */
export const ABOUT_NAV = [
  { label: "Work", href: "/#work" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/#contact" },
] as const;
