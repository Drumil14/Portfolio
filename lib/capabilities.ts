/* ------------------------------------------------------------------ *
 *  What I Do — capabilities content.
 *
 *  Four capabilities, each with a short description and a key identifying its
 *  lightweight, functional visual demonstration (built in HTML/CSS/SVG/GSAP —
 *  never a screenshot).
 * ------------------------------------------------------------------ */

export type VizKind = "design" | "frontend" | "fullstack" | "ai";

export interface Capability {
  index: string;
  title: string;
  description: string;
  viz: VizKind;
}

export const WHATIDO = {
  label: "What I Do",
  count: "04",
  statement: "From the first idea to the final interaction.",
};

export const CAPABILITIES: Capability[] = [
  {
    index: "01",
    title: "Design Engineering",
    description:
      "Bridging visual design and implementation through design systems, reusable components, accessibility, and thoughtful interactions.",
    viz: "design",
  },
  {
    index: "02",
    title: "Frontend Development",
    description:
      "Building responsive, accessible interfaces with attention to performance, architecture, and interaction quality.",
    viz: "frontend",
  },
  {
    index: "03",
    title: "Full-Stack Development",
    description:
      "Connecting interfaces, APIs, application logic, and databases to build cohesive digital products.",
    viz: "fullstack",
  },
  {
    index: "04",
    title: "AI Product Development",
    description:
      "Integrating AI capabilities into practical digital products and meaningful user workflows.",
    viz: "ai",
  },
];
