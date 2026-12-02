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
import "./capabilities.css";
import "./about-me.css";
import "./contact.css";
import { MotionProvider } from "@/components/hero/MotionContext";
import { GlobalGlass } from "@/components/glass/GlobalGlass";
import { SmoothScroll } from "@/components/providers/SmoothScroll";

const geistSans = Geist({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Drumil Mistry — Design Engineer & Full-Stack Engineer",
  description:
    "Drumil Mistry designs and engineers thoughtful digital products at the intersection of design, engineering, and interaction. Based in New Jersey, United States.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${geistSans.variable}`}>
      <body>
        {/* One persistent liquid-glass instance for the whole site. It sits
            behind transparent page content and refracts registered display
            typography; the native cursor stays visible above it. */}
        <MotionProvider>
          <GlobalGlass />
          <SmoothScroll />
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}
