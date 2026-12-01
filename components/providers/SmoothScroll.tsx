"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useMotion } from "@/components/hero/MotionContext";
import { markGlassDirty } from "@/lib/glass/glassRegistry";
import { setLenis } from "@/lib/scroll/smoothScrollTo";

/**
 * The SINGLE coordinated scroll + animation system for the whole site. Lenis
 * smooth scrolling is driven by the GSAP ticker and kept in sync with
 * ScrollTrigger. Smooth scroll is a non-essential animation: it is disabled for
 * reduced-motion and when the global MOTION toggle is off (native scrolling
 * then; ScrollTrigger still works). Every scroll also refreshes the global
 * glass scene so the lens stays aligned with scrolled content.
 */

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function SmoothScroll() {
  const { ready, motionEnabled, reducedMotion } = useMotion();

  useEffect(() => {
    if (!ready) return;
    const smooth = motionEnabled && !reducedMotion;

    // Native scrolling (reduced motion / motion off): keep ScrollTrigger + glass
    // in sync without Lenis.
    if (!smooth) {
      const onScroll = () => markGlassDirty();
      window.addEventListener("scroll", onScroll, { passive: true });
      ScrollTrigger.refresh();
      return () => window.removeEventListener("scroll", onScroll);
    }

    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
    });
    setLenis(lenis);

    lenis.on("scroll", () => {
      ScrollTrigger.update();
      markGlassDirty();
    });

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(tick);
      setLenis(null);
      lenis.destroy();
    };
  }, [ready, motionEnabled, reducedMotion]);

  return null;
}
