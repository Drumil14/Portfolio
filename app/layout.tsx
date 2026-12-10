import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import "./hero.css";
import "./nav.css";
import "./work.css";
import "./case-study.css";
import "./applyflow.css";
import "./forgeui.css";
import "./ledger.css";
import "./about.css";
import "./about-me.css";
import "./contact.css";
import { MotionProvider } from "@/components/hero/MotionContext";
import { GlobalGlass } from "@/components/glass/GlobalGlass";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { ScrollReset } from "@/components/scroll/ScrollReset";
import { SITE_URL, SITE_NAME, SITE_TITLE, SITE_DESCRIPTION } from "@/lib/site";
import { CONTACT, LINKEDIN_URL } from "@/lib/contact";

const geistSans = Geist({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  keywords: [
    "Drumil Mistry",
    "Design Engineer",
    "Full-Stack Engineer",
    "Frontend Engineer",
    "Product Design",
    "Portfolio",
    "New Jersey",
    "React",
    "Next.js",
    "TypeScript",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

// Person + WebSite structured data (JSON-LD) for rich results.
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: SITE_NAME,
      url: SITE_URL,
      jobTitle: "Design Engineer & Full-Stack Engineer",
      email: `mailto:${CONTACT.email}`,
      address: {
        "@type": "PostalAddress",
        addressRegion: "New Jersey",
        addressCountry: "US",
      },
      sameAs: [LINKEDIN_URL, "https://github.com/Drumil14"],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      publisher: { "@id": `${SITE_URL}/#person` },
      inLanguage: "en-US",
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${geistSans.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {/* One persistent liquid-glass instance for the whole site. It sits
            behind transparent page content and refracts registered display
            typography; the native cursor stays visible above it. */}
        <MotionProvider>
          <GlobalGlass />
          <SmoothScroll />
          <ScrollReset />
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}
