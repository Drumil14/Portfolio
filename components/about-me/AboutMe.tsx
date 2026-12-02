"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ABOUT_ME } from "@/lib/aboutMe";
import { useMotion } from "@/components/hero/MotionContext";
import { registerGlassLayer, markGlassDirty } from "@/lib/glass/glassRegistry";
import { drawGlassTextEl } from "@/lib/glass/rasterizeText";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/**
 * A Little About Me — a compact, personal homepage section between What I Do
 * and Contact. An asymmetric editorial split: a single portrait on the left
 * (subtle cursor + scroll parallax) and, on the right, an oversized thoughtful
 * statement, a short intro, and a link to the full /about page.
 *
 * It honours the locked design system exactly: ivory / near-black / copper,
 * the global MOTION toggle + reduced-motion fallback, and the single global
 * liquid-glass instance — the big statement is registered as a glass layer
 * (same mechanism as the footer wordmark / case-study titles), so the lens
 * refracts it. No second glass engine, no media, no layout shift.
 */
export function AboutMe() {
  const ref = useRef<HTMLElement>(null);
  const stmtRef = useRef<HTMLHeadingElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const { glassRendering, motionEnabled, reducedMotion } = useMotion();
  const animate = motionEnabled && !reducedMotion;

  // Refract the personal statement through the single global glass instance.
  useEffect(() => {
    if (!glassRendering) return;
    const paint = (ctx: CanvasRenderingContext2D) => {
      const lines = stmtRef.current?.querySelectorAll<HTMLElement>(".alm__stmt-line");
      if (!lines) return;
      lines.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width < 1 || r.bottom < 0 || r.top > window.innerHeight) return;
        ctx.save();
        ctx.beginPath();
        ctx.rect(r.left - 8, r.top - 8, r.width + 16, r.height + 16);
        ctx.clip();
        ctx.fillStyle = "#151515";
        ctx.textAlign = "left";
        ctx.textBaseline = "alphabetic";
        drawGlassTextEl(ctx, el, el.textContent ?? "", 1);
        ctx.restore();
      });
    };
    const unregister = registerGlassLayer("about-me-statement", paint);
    markGlassDirty();
    const onScroll = () => markGlassDirty();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      unregister();
      window.removeEventListener("scroll", onScroll);
      markGlassDirty();
    };
  }, [glassRendering]);

  // Typography reveals.
  useGSAP(
    () => {
      if (!animate) {
        gsap.set(".alm__stmt-line", { yPercent: 0 });
        gsap.set(".alm__reveal", { opacity: 1, y: 0 });
        return;
      }
      gsap.set(".alm__stmt-line", { yPercent: 112 });
      gsap.set(".alm__reveal", { opacity: 0, y: 22 });
      gsap
        .timeline({ defaults: { ease: "power4.out" }, scrollTrigger: { trigger: ref.current, start: "top 74%" } })
        .to(".alm__reveal", { opacity: 1, y: 0, duration: 0.8, stagger: 0.09, ease: "power3.out" }, 0)
        .to(
          ".alm__stmt-line",
          { yPercent: 0, duration: 1.0, stagger: 0.08, onUpdate: markGlassDirty, onComplete: markGlassDirty },
          0.1
        );
    },
    { scope: ref, dependencies: [animate] }
  );

  // Subtle photographic parallax — cursor (within the frame) + scroll (scrub).
  useGSAP(
    () => {
      if (!animate) {
        gsap.set([mediaRef.current, innerRef.current], { clearProps: "transform" });
        return;
      }
      // Scroll parallax: the media drifts gently within its overscaled frame.
      gsap.fromTo(
        mediaRef.current,
        { yPercent: -6 },
        {
          yPercent: 6,
          ease: "none",
          scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true },
        }
      );

      // Cursor parallax: the inner layer eases toward the pointer.
      const section = ref.current;
      const inner = innerRef.current;
      if (!section || !inner) return;
      const qx = gsap.quickTo(inner, "x", { duration: 0.9, ease: "power3.out" });
      const qy = gsap.quickTo(inner, "y", { duration: 0.9, ease: "power3.out" });
      const onMove = (e: PointerEvent) => {
        const c = section.getBoundingClientRect();
        const nx = ((e.clientX - c.left) / c.width - 0.5) * 2;
        const ny = ((e.clientY - c.top) / c.height - 0.5) * 2;
        qx(nx * 9);
        qy(ny * 9);
      };
      const reset = () => {
        qx(0);
        qy(0);
      };
      section.addEventListener("pointermove", onMove);
      section.addEventListener("pointerleave", reset);
      return () => {
        section.removeEventListener("pointermove", onMove);
        section.removeEventListener("pointerleave", reset);
      };
    },
    { scope: ref, dependencies: [animate] }
  );

  return (
    <section className="alm" id="about-me" ref={ref} aria-label="A little about me">
      <div className="alm__inner">
        <div className="alm__photo alm__reveal">
          <div className="alm__photo-frame">
            <div className="alm__photo-media" ref={mediaRef}>
              <div className="alm__photo-inner" ref={innerRef}>
                {ABOUT_ME.photo.media ? (
                  <img src={ABOUT_ME.photo.media.src} alt="Drumil Mistry" />
                ) : (
                  <span className="alm__photo-label" aria-hidden="true">
                    {ABOUT_ME.photo.label}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="alm__text">
          <span className="alm__eyebrow alm__reveal">{ABOUT_ME.eyebrow}</span>

          <h2
            className="alm__stmt"
            ref={stmtRef}
            style={glassRendering ? { opacity: 0 } : undefined}
          >
            {ABOUT_ME.statement.map((line) => (
              <span className="alm__stmt-mask" key={line}>
                <span className="alm__stmt-line">{line}</span>
              </span>
            ))}
          </h2>

          <p className="alm__intro alm__reveal">{ABOUT_ME.intro}</p>

          <Link href={ABOUT_ME.link.href} className="c-link alm__link alm__reveal">
            <span className="c-link__inner" aria-hidden="true">
              <span>{ABOUT_ME.link.label}</span>
              <span>{ABOUT_ME.link.label}</span>
            </span>
            <span className="sr-only">{ABOUT_ME.link.label}</span>
            <span className="c-link__arrow" aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
