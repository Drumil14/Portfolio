"use client";

import Link from "next/link";
import { NAV_LINKS } from "@/components/hero/heroContent";
import { useMotion } from "@/components/hero/MotionContext";

/**
 * The single global navigation, used on the About page and every case study so
 * they match the homepage exactly. It reuses the approved homepage nav classes
 * (`.hero__top` layout, `.wordmark`, `.nav`, `.nav__link`, `.motion-toggle`) —
 * the homepage hero remains the single source of truth for the design — and is
 * mounted as a top-level sibling (never inside a page's content container) at
 * the same viewport-relative position (`top/left/right: var(--edge)`).
 *
 * Links are absolute so WORK/CONTACT resolve to the homepage from any page.
 */
export function GlobalNav() {
  const { motionEnabled, toggleMotion } = useMotion();

  return (
    <header className="hero__top global-nav">
      <Link href="/" className="wordmark" aria-label="Drumil Mistry, home">
        <span aria-hidden="true">
          DRUMIL
          <br />
          MISTRY
        </span>
      </Link>

      <nav className="nav" aria-label="Primary">
        {NAV_LINKS.map((link) => {
          const href = link.href.startsWith("#") ? `/${link.href}` : link.href;
          return (
            <Link key={link.href} href={href} className="nav__link">
              <span className="nav__link-inner" aria-hidden="true">
                <span>{link.label}</span>
                <span>{link.label}</span>
              </span>
              <span className="sr-only">{link.label}</span>
            </Link>
          );
        })}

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
