"use client";

import { useEffect, useRef, useState } from "react";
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
 * case study. A compact meta row (links, location, live New-York time,
 * copyright, back-to-top) sits above an oversized DRUMIL MISTRY wordmark that
 * spans almost the full width and is refracted by the single global glass lens
 * (same mechanism as the case-study titles — no new glass engine).
 *
 * `showLinks` is off on the homepage, where the Contact section already carries
 * the prominent links, so the content never repeats.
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

export function SiteFooter({ showLinks = true }: { showLinks?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const { glassRendering, motionEnabled, reducedMotion } = useMotion();
  const animate = motionEnabled && !reducedMotion;
  const time = useLocalTime();
  const year = new Date().getFullYear();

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
        start: "top 92%",
        onEnter: (els) =>
          gsap.to(els, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: "power3.out", overwrite: true }),
      });
      gsap.from(".foot__wordmark-inner", {
        yPercent: 108,
        duration: 1.1,
        ease: "power4.out",
        scrollTrigger: { trigger: ".foot__wordmark", start: "top 88%" },
        onUpdate: markGlassDirty,
        onComplete: markGlassDirty,
      });
    },
    { scope: ref, dependencies: [animate] }
  );

  const links = [...CONTACT.links];
  if (CONTACT.resume.available) {
    links.push({ label: "Résumé", href: CONTACT.resume.href, external: true });
  }

  const backToTop = () => smoothScrollTo(0);

  return (
    <footer className="site-footer" ref={ref}>
      <div className="foot__inner">
        <div className="foot__top">
          {showLinks && (
            <nav className="foot__links foot__reveal" aria-label="Elsewhere">
              <a className="c-link" href={`mailto:${CONTACT.email}`}>
                <span className="c-link__inner" aria-hidden="true">
                  <span>Email</span>
                  <span>Email</span>
                </span>
                <span className="sr-only">Email</span>
              </a>
              {links.map((l) => (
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
          <button type="button" className="foot__totop foot__reveal" onClick={backToTop}>
            <span>Back to top</span>
            <span className="foot__totop-arrow" aria-hidden="true">↑</span>
          </button>
        </div>

        <div className="foot__meta foot__reveal">
          <span className="foot__loc">{CONTACT.location}</span>
          <span className="foot__time" suppressHydrationWarning>
            {time ?? " "}
          </span>
          <span className="foot__copy">© {year} {CONTACT.name}</span>
        </div>
      </div>

      <div
        className="foot__wordmark"
        ref={wordRef}
        style={glassRendering ? { opacity: 0 } : undefined}
        aria-hidden="true"
      >
        <span className="foot__wordmark-mask">
          <span className="foot__wordmark-inner">{WORDMARK}</span>
        </span>
      </div>
    </footer>
  );
}
