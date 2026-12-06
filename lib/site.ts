import type { Metadata } from "next";

/**
 * Canonical production origin.
 *
 * Defaults to the Vercel subdomain; override by setting NEXT_PUBLIC_SITE_URL in
 * the Vercel project settings if the deployed domain differs (so canonical URLs,
 * Open Graph tags, the sitemap and structured data all stay correct).
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://drumil-mistry.vercel.app"
).replace(/\/+$/, "");

export const SITE_NAME = "Drumil Mistry";

export const SITE_TITLE =
  "Drumil Mistry — Design Engineer & Full-Stack Engineer";

export const SITE_DESCRIPTION =
  "Drumil Mistry designs and engineers thoughtful digital products at the intersection of design, engineering, and interaction. Based in New Jersey, United States.";

/**
 * Build a page's metadata with a self-referencing canonical URL plus matching
 * Open Graph / Twitter tags. Keeps every route canonical to itself (not to the
 * homepage) and inherits the shared OG image from the root layout.
 */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  /** Route path beginning with a slash, e.g. "/about". */
  path: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title,
      description,
      url: `${SITE_URL}${path}`,
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}
