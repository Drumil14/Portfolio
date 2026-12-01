/* ------------------------------------------------------------------ *
 *  Contact + footer — single source of truth.
 *
 *  Shared by the homepage Contact section and the global footer, so the email,
 *  links, availability and location are edited in exactly one place.
 * ------------------------------------------------------------------ */

/**
 * LinkedIn profile URL. No existing URL was configured in the repo — this is a
 * best guess from the email handle. CONFIRM the exact URL with Drumil.
 */
export const LINKEDIN_URL = "https://www.linkedin.com/in/drumilmistry14";

export interface ContactLink {
  label: string;
  href: string;
  /** External links open in a new tab and show an up-right arrow. */
  external?: boolean;
}

export const CONTACT = {
  name: "Drumil Mistry",
  email: "drumilmistry14@gmail.com",
  availability: "Open to full-time opportunities",
  location: "New Jersey, United States",
  timezone: "America/New_York",

  headline: ["Let's make", "something."] as const,

  links: [
    { label: "LinkedIn", href: LINKEDIN_URL, external: true },
    { label: "GitHub", href: "https://github.com/Drumil14", external: true },
    { label: "Calendly", href: "https://calendly.com/drumilmistry14/30min", external: true },
  ] satisfies ContactLink[],

  /**
   * Résumé download. Wired and ready, but hidden until the PDF is uploaded to
   * /public — flip `available` to true (and drop the file at `href`) to show it.
   */
  resume: { href: "/drumil-mistry-resume.pdf", available: false },
};

/** The closing wordmark, shared by the footer (uppercased in CSS). */
export const WORDMARK = "Drumil Mistry";
