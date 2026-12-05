"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Navigation } from "./Navigation";
import { Headline } from "./Headline";
import { HeroGlassLayer } from "./HeroGlassLayer";
import { CustomCursor } from "./CustomCursor";
import { useMotion } from "./MotionContext";
import type { HeadlineController } from "./HeadlineController";
import { AVAILABILITY } from "./heroContent";
import { smoothScrollTo } from "@/lib/scroll/smoothScrollTo";

gsap.registerPlugin(useGSAP);

export function Hero() {
  const { motionEnabled, reducedMotion, ready, glassEnabled, glassRendering } =
    useMotion();
  const heroRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLElement>(null);
  const headlineApiRef = useRef<HeadlineController | null>(null);

  const [phase, setPhase] = useState<"loading" | "ready">("loading");
  const [entranceDone, setEntranceDone] = useState(false);
  const [hovering, setHovering] = useState(false);

  // Hand the big headline to the GLOBAL glass lens once the entrance has
  // finished (preserving the entrance animation). The DOM headline is hidden
  // only once the glass is actually rendering it — otherwise it stays crisp
  // (reduced motion, touch, WebGL unsupported, or motion toggled off).
  const registerGlass = ready && entranceDone && glassEnabled;
  const glassShown = entranceDone && glassRendering;
  const cursorActive = false;

  useEffect(() => {
    if (ready) setPhase("ready");
  }, [ready]);

  useGSAP(
    () => {
      if (!ready) return;

      if (reducedMotion || !motionEnabled) {
        gsap.set(".reveal", { opacity: 1, y: 0 });
        setEntranceDone(true);
        return;
      }

      gsap.set(".reveal", { opacity: 0, y: 16 });

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: () => setEntranceDone(true),
      });

      tl.to(
        ".hero__top .reveal",
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.07 },
        0.1
      )
        .to(
          ".hero__headline .reveal",
          { opacity: 1, y: 0, duration: 0.75, stagger: 0.12, ease: "power4.out" },
          0.24
        )
        .to(
          ".hero__aside .reveal",
          { opacity: 1, y: 0, duration: 0.5, stagger: 0.09 },
          "-=0.42"
        );
    },
    { scope: heroRef, dependencies: [ready, motionEnabled, reducedMotion] }
  );

  return (
    <main
      ref={heroRef}
      className={`hero${glassShown ? " hero--fluid" : ""}${
        !motionEnabled ? " hero--still" : ""
      }`}
      data-phase={phase}
    >
      <HeroGlassLayer
        active={registerGlass}
        headlineRef={headlineRef}
        headlineApiRef={headlineApiRef}
      />

      <div className="hero__grain" aria-hidden="true" />

      <Headline containerRef={headlineRef} apiRef={headlineApiRef} />

      <div className="hero__ui">
        <header className="hero__top">
          <a
            href="#"
            className="wordmark reveal"
            aria-label="Drumil Mistry, home"
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
          >
            <span aria-hidden="true">
              DRUMIL
              <br />
              MISTRY
            </span>
          </a>
          <Navigation onHoverChange={setHovering} />
        </header>

        <div className="hero__aside">
          <p className="hero__intro reveal">
            I design and engineer thoughtful digital products at the
            intersection of design, engineering, and{" "}
            <span className="accent">interaction.</span>
          </p>

          <a
            className="hero__avail reveal"
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              smoothScrollTo("#contact");
            }}
          >
            <span className="hero__avail-kicker">{AVAILABILITY.kicker}</span>
            <span className="hero__avail-line">
              <span className="hero__avail-roll" aria-hidden="true">
                <span>{AVAILABILITY.line}</span>
                <span>{AVAILABILITY.line}</span>
              </span>
              <span className="hero__avail-arrow" aria-hidden="true">↗</span>
            </span>
            <span className="sr-only">{AVAILABILITY.line} — go to contact</span>
          </a>
          <div className="hero__scroll reveal">
            <span className="eyebrow eyebrow--soft">SCROLL</span>
            <span className="hero__scroll-arrow eyebrow" aria-hidden="true">
              ↓
            </span>
          </div>
        </div>
      </div>

      <CustomCursor active={cursorActive} hovering={hovering} />
    </main>
  );
}
