"use client";

import Link from "next/link";
import { ABOUT_NAV } from "@/lib/about/aboutContent";
import { useMotion } from "@/components/hero/MotionContext";

/**
 * Top navigation for the About page. Reuses the site's existing nav + motion
 * toggle styling (`.nav`, `.nav__link`, `.motion-toggle`) so it reads as the
 * same system, but with cross-page links (the page lives at /about) and the
 * shared global MOTION toggle. The hero's own nav is left untouched.
 */

export function AboutNav() {
  const { motionEnabled, toggleMotion } = useMotion();

  return (
    <header className="ab-header">
      <Link href="/" className="ab-wordmark-sm" aria-label="Home — Drumil Mistry">
        DM<span aria-hidden="true">.</span>
      </Link>

      <nav className="nav" aria-label="Primary">
        {ABOUT_NAV.map((link) => (
          <Link key={link.href} href={link.href} className="nav__link">
            <span className="nav__link-inner" aria-hidden="true">
              <span>{link.label}</span>
              <span>{link.label}</span>
            </span>
            <span className="sr-only">{link.label}</span>
          </Link>
        ))}

        <button
          type="button"
          className="motion-toggle"
          aria-pressed={motionEnabled}
          aria-label={`Motion effects ${motionEnabled ? "on" : "off"}`}
          onClick={toggleMotion}
        >
          <span className="motion-toggle__label" aria-hidden="true">MOTION</span>
          <span className="motion-toggle__track" aria-hidden="true">
            <span className="motion-toggle__thumb" />
          </span>
        </button>
      </nav>
    </header>
  );
}
