/* ------------------------------------------------------------------ *
 *  Contact + footer — single source of truth.
 *
 *  Shared by the homepage Contact section and the global footer, so the email,
 *  links, availability and location are edited in exactly one place.
 * ------------------------------------------------------------------ */

/** LinkedIn profile URL (confirmed by Drumil; matches the résumé header). */
export const LINKEDIN_URL = "https://www.linkedin.com/in/drumilmistry";

export interface ContactLink {
  label: string;
  href: string;
  /** External links open in a new tab and show an up-right arrow. */
  external?: boolean;
  /** "direct" = a way to reach Drumil now (Calendly); "profile" = a profile/asset. */
  kind?: "direct" | "profile";
}

export const CONTACT = {
  name: "Drumil Mistry",
  email: "drumilmistry14@gmail.com",
  location: "New Jersey, USA",
  timezone: "America/New_York",

  headline: ["Let's build", "something good."] as const,

  links: [
    { label: "Calendly", href: "https://calendly.com/drumilmistry14/30min", external: true, kind: "direct" },
    { label: "LinkedIn", href: LINKEDIN_URL, external: true, kind: "profile" },
    { label: "GitHub", href: "https://github.com/Drumil14", external: true, kind: "profile" },
  ] satisfies ContactLink[],

  /** Résumé download — PDF lives at public/drumil-mistry-resume.pdf. */
  resume: { href: "/drumil-mistry-resume.pdf", available: true },
};

/** The closing wordmark, shared by the footer (uppercased in CSS). */
export const WORDMARK = "Drumil Mistry";
