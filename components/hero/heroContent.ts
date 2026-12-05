type RGB = [number, number, number];
/** Local copy of the hero palette type (the custom fluid engine it used to
 *  live with is archived in `_backup/custom-fluid/`). */
interface FluidPalette {
  bg: RGB;
  inkText: RGB;
  fluidInk: RGB;
  champagne: RGB;
  silver: RGB;
  copper: RGB;
}

/** Rotating first word; ENGINEER stays anchored and stationary. */
export const ROLE_WORDS = [
  "DESIGN",
  "FRONTEND",
  "FULL-STACK",
  "SOFTWARE",
] as const;

export const ANCHOR_WORD = "ENGINEER";

export const NAV_LINKS = [
  { label: "WORK", href: "#work" },
  { label: "ABOUT", href: "/about" },
  { label: "CONTACT", href: "#contact" },
] as const;

/** Availability — a personal editorial line (links to Contact), not a status pill. */
export const AVAILABILITY = { kicker: "Currently", line: "Looking for my next team." };

/**
 * Near-monochromatic palette. The fluid is grayscale ink; champagne/silver are
 * revealed only inside the typography where the fluid crosses it.
 */
export const PALETTE: FluidPalette = {
  bg: [239, 238, 234], // #EFEEEA warm ivory
  inkText: [21, 21, 21], // #151515 near-black type
  fluidInk: [26, 26, 26], // #1A1A1A neutral ink (no warmth)
  champagne: [214, 198, 170], // #D6C6AA subtle warm metallic
  silver: [201, 203, 205], // #C9CBCD neutral silver glint
  copper: [183, 130, 96], // #B78260 — UI accents only (divider, intro, status)
};
