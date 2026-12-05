"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CONTACT } from "@/lib/contact";
import { useMotion } from "@/components/hero/MotionContext";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/**
 * The homepage closing statement. Oversized, regular-weight display type set in
 * two asymmetric lines (an echo of the hero), a click-to-copy email with an
 * animated confirmation, an understated availability line, and a small set of
 * rollover links. No form, no CTA card — just a confident invitation.
 */

export function ContactSection() {
  const ref = useRef<HTMLElement>(null);
  const { motionEnabled, reducedMotion } = useMotion();
  const animate = motionEnabled && !reducedMotion;
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1900);
    } catch {
      /* clipboard unavailable — the mailto link below still works */
    }
  };

  useGSAP(
    () => {
      if (!animate) {
        gsap.set(".contact__line-inner, .contact__reveal", { yPercent: 0, opacity: 1, y: 0 });
        return;
      }
      gsap.set(".contact__line-inner", { yPercent: 115 });
      gsap.set(".contact__reveal", { opacity: 0, y: 20 });
      gsap
        .timeline({ scrollTrigger: { trigger: ref.current, start: "top 68%" } })
        .to(".contact__line-inner", { yPercent: 0, duration: 1, ease: "power4.out", stagger: 0.12 })
        .to(".contact__reveal", { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.1 }, 0.4);
    },
    { scope: ref, dependencies: [animate] }
  );

  const directLinks = CONTACT.links.filter((l) => l.kind === "direct");
  const profileLinks: typeof CONTACT.links = CONTACT.links.filter((l) => l.kind === "profile");
  if (CONTACT.resume.available) {
    profileLinks.push({ label: "Résumé", href: CONTACT.resume.href, external: true, kind: "profile" });
  }

  const renderLink = (l: (typeof CONTACT.links)[number]) => (
    <a
      key={l.label}
      className="c-link"
      href={l.href}
      {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...(l.label === "Résumé" ? { download: "" } : {})}
    >
      <span className="c-link__inner" aria-hidden="true">
        <span>{l.label}</span>
        <span>{l.label}</span>
      </span>
      <span className="sr-only">{l.label}</span>
      {l.external && <span className="c-link__arrow" aria-hidden="true">↗</span>}
    </a>
  );

  return (
    <section className="contact" id="contact" ref={ref} aria-label="Contact">
      <div className="contact__inner">
        <h2 className="contact__head">
          {CONTACT.headline.map((line, i) => (
            <span className={`contact__line contact__line--${i}`} key={line}>
              <span className="contact__line-mask">
                <span className="contact__line-inner">{line}</span>
              </span>
            </span>
          ))}
        </h2>

        <div className="contact__grid contact__reveal">
          {/* Direct — the ways to reach me now */}
          <div className="contact__col">
            <span className="contact__col-label">Direct</span>
            <div className="contact__email-row">
              <button
                type="button"
                className={`contact__email${copied ? " is-copied" : ""}`}
                onClick={copyEmail}
                aria-label={`Copy email address ${CONTACT.email}`}
              >
                <span className="contact__email-text">{CONTACT.email}</span>
                <span className="contact__email-copy" aria-hidden="true">
                  {copied ? "Copied" : "Click to copy"}
                </span>
              </button>
              <a className="contact__mailto" href={`mailto:${CONTACT.email}`} aria-label="Open email client">
                <span className="contact__mailto-arrow" aria-hidden="true">↗</span>
              </a>
            </div>
            {directLinks.length > 0 && (
              <nav className="contact__col-links" aria-label="Book a call">
                {directLinks.map(renderLink)}
              </nav>
            )}
          </div>

          {/* Elsewhere — profiles and documents */}
          <div className="contact__col contact__col--end">
            <span className="contact__col-label">Elsewhere</span>
            <nav className="contact__col-links" aria-label="Profiles">
              {profileLinks.map(renderLink)}
            </nav>
          </div>
        </div>
      </div>
    </section>
  );
}
