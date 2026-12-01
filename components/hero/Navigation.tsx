"use client";

import { NAV_LINKS } from "./heroContent";
import { useMotion } from "./MotionContext";

interface NavProps {
  onHoverChange: (hovering: boolean) => void;
}

export function Navigation({ onHoverChange }: NavProps) {
  const { motionEnabled, toggleMotion } = useMotion();

  return (
    <nav className="nav reveal" aria-label="Primary">
      {NAV_LINKS.map((link) => (
        <a
          key={link.href}
          href={link.href}
          className="nav__link"
          onMouseEnter={() => onHoverChange(true)}
          onMouseLeave={() => onHoverChange(false)}
        >
          <span className="nav__link-inner" aria-hidden="true">
            <span>{link.label}</span>
            <span>{link.label}</span>
          </span>
          <span className="sr-only">{link.label}</span>
        </a>
      ))}

      <button
        type="button"
        className="motion-toggle"
        aria-pressed={motionEnabled}
        aria-label={`Motion effects ${motionEnabled ? "on" : "off"}`}
        onClick={toggleMotion}
        onMouseEnter={() => onHoverChange(true)}
        onMouseLeave={() => onHoverChange(false)}
      >
        <span className="motion-toggle__label" aria-hidden="true">
          MOTION
        </span>
        <span className="motion-toggle__track" aria-hidden="true">
          <span className="motion-toggle__thumb" />
        </span>
      </button>
    </nav>
  );
}
