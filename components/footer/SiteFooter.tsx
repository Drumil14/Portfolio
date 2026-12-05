"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CONTACT, WORDMARK } from "@/lib/contact";
import { useMotion } from "@/components/hero/MotionContext";
import { registerGlassLayer, markGlassDirty } from "@/lib/glass/glassRegistry";
import { drawGlassTextEl } from "@/lib/glass/rasterizeText";
import { smoothScrollTo } from "@/lib/scroll/smoothScrollTo";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/**
 * The global footer — one reusable closing across the homepage, About and every
 * case study. Three layers: a meta bar (location · live time · back to top), an
 * oversized DRUMIL MISTRY wordmark sized by actual measurement (never a guessed
 * viewport unit) so it fills the width without clipping, and a credit bar. The
 * wordmark is refracted by the single global glass lens (same mechanism as the
 * case-study titles — no new glass engine) and reveals on scroll, completing
 * before the visitor reaches the bottom.
 */

function useLocalTime() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: CONTACT.timezone,
      hour: "numeric",
      minute: "2-digit",
      timeZoneName: "short",
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}

export function SiteFooter({ showLinks = false }: { showLinks?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLSpanElement>(null);
  const { glassRendering, motionEnabled, reducedMotion } = useMotion();
  const animate = motionEnabled && !reducedMotion;
  const time = useLocalTime();
  const year = new Date().getFullYear();

  // Size the wordmark from its ACTUAL rendered text width (measured at a
  // reference size with a Range, so a constrained/overflowing box never reports
  // a clipped width), not a guessed vw — it fills the content box edge-to-edge
  // without horizontal clipping at any viewport. CSS carries a vw fallback.
  const fitWordmark = useCallback(() => {
    const inner = innerRef.current;
    const box = wordRef.current;
    if (!inner || !box) return;
    const cs = getComputedStyle(box);
    const avail = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    if (avail <= 0) return;
    const BASE = 200;
    inner.style.fontSize = `${BASE}px`;
    // True rendered text width (includes letter-spacing, ignores box clamping).
    let natural = 0;
    try {
      const range = document.createRange();
      range.selectNodeContents(inner);
      natural = range.getBoundingClientRect().width;
    } catch {
      /* fall through */
    }
    if (!natural) natural = inner.scrollWidth;
    if (natural > 0) {
      inner.style.fontSize = `${(avail / natural) * BASE}px`;
      markGlassDirty();
    }
  }, []);

  useEffect(() => {
    fitWordmark();
    window.addEventListener("resize", fitWordmark);
    // Any container-size change (not just window resize) re-fits.
    const ro = new ResizeObserver(() => fitWordmark());
    if (wordRef.current) ro.observe(wordRef.current);
    // Re-fit once the web font is ready (metrics differ from the fallback).
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(fitWordmark).catch(() => {});
    }
    return () => {
      window.removeEventListener("resize", fitWordmark);
      ro.disconnect();
    };
  }, [fitWordmark]);

  // Refract the wordmark through the single global glass instance.
  useEffect(() => {
    if (!glassRendering) return;
    const paint = (ctx: CanvasRenderingContext2D) => {
      const inner = wordRef.current?.querySelector<HTMLElement>(".foot__wordmark-inner");
      if (!inner) return;
      const r = inner.getBoundingClientRect();
      if (r.width < 1 || r.bottom < 0 || r.top > window.innerHeight) return;
      ctx.save();
      ctx.beginPath();
      ctx.rect(r.left - 8, r.top - 8, r.width + 16, r.height + 16);
      ctx.clip();
      ctx.fillStyle = "#151515";
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      drawGlassTextEl(ctx, inner, inner.textContent ?? "", 1);
      ctx.restore();
    };
    const unregister = registerGlassLayer("footer-wordmark", paint);
    markGlassDirty();
    const onScroll = () => markGlassDirty();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      unregister();
      window.removeEventListener("scroll", onScroll);
      markGlassDirty();
    };
  }, [glassRendering]);

  useGSAP(
    () => {
      if (!animate) {
        gsap.set(".foot__wordmark-inner", { yPercent: 0 });
        gsap.set(".foot__reveal", { opacity: 1, y: 0 });
        return;
      }
      gsap.set(".foot__reveal", { opacity: 0, y: 16 });
      ScrollTrigger.batch(".foot__reveal", {
        start: "top 94%",
        onEnter: (els) =>
          gsap.to(els, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: "power3.out", overwrite: true }),
      });
      // Scroll-driven wordmark reveal that COMPLETES before the page bottom:
      // scrubbed from when the wordmark enters to when its top reaches ~45vh.
      gsap.fromTo(
        ".foot__wordmark-inner",
        { yPercent: 115 },
        {
          yPercent: 0,
          ease: "none",
          scrollTrigger: {
            // Completes while the wordmark top is still ~72% down the viewport —
            // reachable well before the page bottom (footer top only reaches
            // ~60% at max scroll), so the reveal finishes before the visitor
            // lands at the bottom.
            trigger: ".foot__wordmark",
            start: "top 96%",
            end: "top 72%",
            scrub: 0.5,
            onUpdate: markGlassDirty,
            onRefresh: markGlassDirty,
          },
        }
      );
    },
    { scope: ref, dependencies: [animate] }
  );

  const backToTop = () => smoothScrollTo(0);

  // Compact links for non-home routes (the homepage's Contact section already
  // carries them, so the homepage footer passes showLinks={false}).
  const byLabel = (lbl: string) => CONTACT.links.find((l) => l.label === lbl);
  const footerLinks = [
    { label: "Email", href: `mailto:${CONTACT.email}` },
    byLabel("LinkedIn"),
    byLabel("GitHub"),
    byLabel("Calendly"),
    ...(CONTACT.resume.available
      ? [{ label: "Résumé", href: CONTACT.resume.href, external: true }]
      : []),
  ].filter(Boolean) as { label: string; href: string; external?: boolean }[];

  return (
    <footer className="site-footer" ref={ref}>
      <div className="foot__inner">
        {/* Top layer — place, live local time, (links off-home,) back to top */}
        <div className="foot__bar foot__bar--top foot__reveal">
          <span className="foot__loc">{CONTACT.location}</span>
          <span className="foot__time" suppressHydrationWarning>
            {time ?? " "}
          </span>
          {showLinks && (
            <nav className="foot__links" aria-label="Elsewhere">
              {footerLinks.map((l) => (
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
              ))}
            </nav>
          )}
          <button type="button" className="foot__totop" onClick={backToTop}>
            <span>Back to top</span>
            <span className="foot__totop-arrow" aria-hidden="true">↑</span>
          </button>
        </div>

        {/* Middle layer — oversized wordmark, measured to fill the width */}
        <div
          className="foot__wordmark"
          ref={wordRef}
          style={glassRendering ? { opacity: 0 } : undefined}
          aria-hidden="true"
        >
          <span className="foot__wordmark-mask">
            <span className="foot__wordmark-inner" ref={innerRef}>
              {WORDMARK}
            </span>
          </span>
        </div>

        {/* Bottom layer — authorship + copyright */}
        <div className="foot__bar foot__bar--bottom foot__reveal">
          <span className="foot__credit">Designed &amp; developed by me</span>
          <span className="foot__copy">
            © {year} {CONTACT.name}
          </span>
        </div>
      </div>
    </footer>
  );
}
