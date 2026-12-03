/* ------------------------------------------------------------------ *
 *  Case-study content model.
 *
 *  Reusable across projects, but deliberately NOT a rigid template: each
 *  case study composes the sections it needs with its own content. Sections
 *  and claims can be flagged `provisional` when they await real source files,
 *  design assets, or repository confirmation — the UI marks these clearly so
 *  verified work is never confused with content awaiting confirmation.
 * ------------------------------------------------------------------ */

export interface MediaRef {
  kind: "image" | "video" | "placeholder";
  src?: string;
  poster?: string;
  alt?: string;
  /** Label shown on a placeholder. */
  label?: string;
  /** CSS aspect-ratio, e.g. "16 / 10". */
  aspect?: string;
}

export interface CaseStudyLinks {
  live?: string | null;
  github?: string | null;
}

export interface NextProject {
  number: string;
  name: string;
  slug: string;
  /** False until that case study exists; its link stays disabled. */
  available: boolean;
}

export interface CaseStudyMeta {
  slug: string;
  /** "01" */
  number: string;
  total: string;
  title: string;
  intro: string;
  role: string;
  category: string;
  tech: string[];
  links: CaseStudyLinks;
  next: NextProject;
}

export interface Chapter {
  id: string;
  /** "01" */
  index: string;
  label: string;
}

export interface ProblemContent {
  statement: string;
  lead: string;
  body: string[];
  /** Scattered sources that converge in the diagram. */
  fragments: { id: string; label: string }[];
  unifiedLabel: string;
}

export interface EcosystemArea {
  id: string;
  label: string;
  summary: string;
  detail: string;
  /** Where AI adds meaningful value, if applicable. */
  ai?: string;
}

export interface ProductThinkingContent {
  lead: string;
  body: string[];
  areas: EcosystemArea[];
}

/** Composition used to present a showcase item (varied, not uniform). */
export type ShowcaseLayout = "full" | "split" | "annotated" | "details" | "dark" | "focus";

export interface GalleryItem {
  id: string;
  title: string;
  /** Concise caption — one line, not a paragraph. */
  annotation: string;
  /** Full-resolution asset; opens in the lightbox for inspection. */
  media: MediaRef;
  /** How the item is composed in the showcase. Defaults to "full". */
  layout?: ShowcaseLayout;
  /** Short supporting annotations (used by the "annotated" layout). */
  notes?: string[];
  /** Focused crops shown in place of `media` (used by "details" / "focus"). */
  extras?: MediaRef[];
}

export interface DesignExplorationContent {
  lead: string;
  items: GalleryItem[];
  provisional: boolean;
}

export interface ArchNode {
  id: string;
  label: string;
  role: string;
  tech?: string[];
  /** Grid column group for layout: 0 = client/edge … */
  tier: number;
  /** Marks a node whose details are not yet confirmed from source. */
  unconfirmed?: boolean;
}

export interface ArchEdge {
  from: string;
  to: string;
}

export interface EngineeringArea {
  id: string;
  title: string;
  body: string[];
  provisional?: boolean;
}

export interface EngineeringContent {
  lead: string;
  architecture: {
    nodes: ArchNode[];
    edges: ArchEdge[];
    note: string;
    provisional: boolean;
  };
  areas: EngineeringArea[];
}

export interface CaseStudy {
  meta: CaseStudyMeta;
  chapters: Chapter[];
  heroMedia: MediaRef;
  overview: { lead: string; body: string[] };
  problem: ProblemContent;
  productThinking: ProductThinkingContent;
  designExploration: DesignExplorationContent;
  engineering: EngineeringContent;
}
