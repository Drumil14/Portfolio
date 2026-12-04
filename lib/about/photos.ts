/* ------------------------------------------------------------------ *
 *  About — personal photo collection config.
 *
 *  A centralised, declarative layout so photos are trivial to add, remove or
 *  rearrange later. Positions are percentages of the landscape canvas
 *  (center-based: x/y mark each item's centre), so the composition scales
 *  cleanly. Each photo's `ar` is its REAL native aspect ratio, so the resting
 *  cluster and the expanded viewer both show the full, uncropped photograph —
 *  no forced crops, no clipped faces, no distortion.
 * ------------------------------------------------------------------ */

export type PhotoKind = "landscape" | "portrait" | "small" | "sticker";

export interface PhotoItem {
  id: string;
  kind: PhotoKind;
  /** Caption — also used as the accessible label. */
  label: string;
  /** Centre position as % of the canvas. */
  x: number;
  y: number;
  /** Width as % of canvas width. Height follows the aspect ratio. */
  w: number;
  /** Aspect ratio (width / height) — the image's real native ratio. */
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

/* Native pixel sizes (for reference):
 *   winter 1536×2048 (3:4)   cafe 1086×1448 (3:4)   autumn 1536×2048 (3:4)
 *   nyc-skyline / ramen / empire-state 1152×2048 (9:16)
 * ar values below are width/height of each of those. */
const AR_3x4 = 0.75;
const AR_9x16 = 0.5625;

/** The arrangement — a playful, overlapping cluster, not a grid.
 *  winter anchors the centre; cafe + skyline flank it; autumn, Empire State
 *  and ramen fill the corners. All use native ratios so nothing is cropped. */
export const PHOTOS: PhotoItem[] = [
  // Dominant central photograph.
  {
    id: "winter",
    kind: "portrait",
    label: "Snow day",
    x: 48, y: 51, w: 27, ar: AR_3x4, rot: -3, z: 5, depth: 0.5, expandable: true,
    media: { src: "/about/photos/winter.webp", kind: "image" },
  },
  // Left supporting portrait.
  {
    id: "cafe",
    kind: "portrait",
    label: "A moment away from the screen",
    x: 25, y: 45, w: 20, ar: AR_3x4, rot: -7, z: 3, depth: 1.05, expandable: true,
    media: { src: "/about/photos/cafe.webp", kind: "image" },
  },
  // Right supporting photograph — tall night skyline.
  {
    id: "nyc-skyline",
    kind: "portrait",
    label: "City lights",
    x: 71, y: 48, w: 19, ar: AR_9x16, rot: 6, z: 3, depth: 1.05, expandable: true,
    media: { src: "/about/photos/nyc-skyline.webp", kind: "image" },
  },
  // Top-left colour accent.
  {
    id: "autumn",
    kind: "small",
    label: "Autumn colors",
    x: 25, y: 22, w: 15, ar: AR_3x4, rot: 6, z: 4, depth: 1.5, expandable: true,
    media: { src: "/about/photos/autumn.webp", kind: "image" },
  },
  // Top-right dark accent — nestled against the skyline (both NYC night shots).
  {
    id: "empire-state",
    kind: "small",
    label: "New York after dark",
    x: 70, y: 19, w: 10.5, ar: AR_9x16, rot: 8, z: 4, depth: 1.6, expandable: true,
    media: { src: "/about/photos/empire-state.webp", kind: "image" },
  },
  // Bottom accent.
  {
    id: "ramen",
    kind: "small",
    label: "Good food",
    x: 37, y: 78, w: 13, ar: AR_9x16, rot: -9, z: 6, depth: 1.7, expandable: true,
    media: { src: "/about/photos/ramen.webp", kind: "image" },
  },
  // Stickers — small decorative marks tucked into the gaps, do not expand.
  { id: "st-mark", kind: "sticker", label: "", glyph: "DM", x: 47, y: 11, w: 7, ar: 1, rot: -6, z: 9, depth: 2.2 },
  { id: "st-cam", kind: "sticker", label: "", glyph: "◉", dark: true, x: 86, y: 82, w: 7.5, ar: 1, rot: 10, z: 9, depth: 1.9 },
  { id: "st-deploy", kind: "sticker", label: "", glyph: "▲", dark: true, x: 13, y: 78, w: 7, ar: 1, rot: -8, z: 9, depth: 2.0 },
];
