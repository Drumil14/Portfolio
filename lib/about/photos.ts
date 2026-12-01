/* ------------------------------------------------------------------ *
 *  About — personal photo collection config.
 *
 *  A centralised, declarative layout so photos are trivial to add, remove or
 *  rearrange later. Positions are percentages of the landscape canvas
 *  (center-based: x/y mark each item's centre), so the composition scales
 *  cleanly. `media` stays null for now — labelled neutral placeholders render
 *  at the correct dimensions until the real photographs are supplied.
 * ------------------------------------------------------------------ */

export type PhotoKind = "landscape" | "portrait" | "small" | "sticker";

export interface PhotoItem {
  id: string;
  kind: PhotoKind;
  /** Placeholder caption (replaced by the real image later). */
  label: string;
  /** Centre position as % of the canvas. */
  x: number;
  y: number;
  /** Width as % of canvas width. Height follows the aspect ratio. */
  w: number;
  /** Aspect ratio (width / height). */
  ar: number;
  /** Resting rotation, degrees. */
  rot: number;
  /** Stacking order (hover temporarily raises above all). */
  z: number;
  /** Parallax strength — larger = moves more with the cursor (depth cue). */
  depth: number;
  /** Photos can expand on click; stickers cannot. */
  expandable?: boolean;
  /** Small glyph for stickers. */
  glyph?: string;
  /** Dark sticker chrome vs light. */
  dark?: boolean;
  /** Real asset under /public (null → placeholder). */
  media?: { src: string; poster?: string; kind: "image" | "video" } | null;
}

/** The arrangement — a playful, overlapping cluster, not a grid. */
export const PHOTOS: PhotoItem[] = [
  {
    id: "hiking",
    kind: "landscape",
    label: "Trail",
    x: 26, y: 48, w: 30, ar: 1.45, rot: -9, z: 2, depth: 1.35, expandable: true, media: null,
  },
  {
    id: "sand",
    kind: "portrait",
    label: "Coast",
    x: 75, y: 46, w: 20, ar: 0.72, rot: 7, z: 2, depth: 1.35, expandable: true, media: null,
  },
  {
    id: "selfie",
    kind: "portrait",
    label: "Me",
    x: 50, y: 22, w: 21, ar: 0.78, rot: 4, z: 4, depth: 1.0, expandable: true, media: null,
  },
  {
    id: "central",
    kind: "landscape",
    label: "Summit",
    x: 50, y: 55, w: 38, ar: 1.5, rot: -2, z: 5, depth: 0.55, expandable: true, media: null,
  },
  {
    id: "dog",
    kind: "small",
    label: "Good boy",
    x: 34, y: 78, w: 18, ar: 0.82, rot: -11, z: 6, depth: 1.7, expandable: true, media: null,
  },
  {
    id: "shades",
    kind: "portrait",
    label: "Portrait",
    x: 53, y: 80, w: 17, ar: 0.74, rot: 7, z: 7, depth: 1.25, expandable: true, media: null,
  },
  // Stickers — small decorative marks, do not expand.
  { id: "st-deploy", kind: "sticker", label: "", glyph: "▲", dark: true, x: 27, y: 26, w: 7.5, ar: 1, rot: -8, z: 9, depth: 2.0 },
  { id: "st-mark", kind: "sticker", label: "", glyph: "DM", x: 64, y: 23, w: 7.5, ar: 1, rot: 10, z: 9, depth: 2.2 },
  { id: "st-cam", kind: "sticker", label: "", glyph: "◉", dark: true, x: 67, y: 73, w: 8, ar: 1, rot: 9, z: 9, depth: 1.9 },
];
