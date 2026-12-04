/* ------------------------------------------------------------------ *
 *  A Little About Me — homepage section content.
 *
 *  A compact, personal teaser that sits between "What I Do" and Contact and
 *  leads to the full /about page. Deliberately NOT a copy of the About page:
 *  one thoughtful statement, a short intro, a single portrait, and a link.
 *  Centralised so the copy is easy to tune without touching layout.
 * ------------------------------------------------------------------ */

export const ABOUT_ME = {
  eyebrow: "A Little About Me",

  /** Large, thoughtful personal statement — one line per array entry so each
   *  can be masked-revealed and refracted by the global glass individually. */
  statement: ["Details people feel,", "not just see."],

  /** A short introduction — a teaser, not the full About biography. */
  intro:
    "I'm Drumil — a software engineer with a designer's eye, working across frontend, full-stack, and design systems. I came to code through electrical and computer engineering, and stayed for the craft of building things people genuinely enjoy using.",

  link: { label: "More About Me", href: "/about" },

  /** Single portrait — professional headshot (1122×1402, native 4:5). */
  photo: {
    label: "Drumil",
    media: { src: "/about/portrait.webp", kind: "image" } as { src: string; kind: "image" } | null,
  },
};
