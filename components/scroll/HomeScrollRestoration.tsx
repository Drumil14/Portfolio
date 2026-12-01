"use client";

import { useEffect } from "react";
import { smoothScrollTo } from "@/lib/scroll/smoothScrollTo";

/**
 * Restores the homepage scroll position when returning from a case study.
 * Lenis + Next's automatic restoration conflict, so we manage it manually:
 * the scroll position is saved continuously, and on a back/forward navigation
 * it is restored (immediately, through Lenis) once the layout has settled.
 */

const KEY = "dm-home-scroll";

export function HomeScrollRestoration() {
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";

    const save = () => {
      try {
        sessionStorage.setItem(KEY, String(Math.round(window.scrollY)));
      } catch {
        /* ignore */
      }
    };
    window.addEventListener("scroll", save, { passive: true });

    const nav = performance.getEntriesByType(
      "navigation"
    )[0] as PerformanceNavigationTiming | undefined;
    const isBackForward = nav?.type === "back_forward";

    if (isBackForward) {
      let y = 0;
      try {
        y = Number(sessionStorage.getItem(KEY) || 0);
      } catch {
        /* ignore */
      }
      if (y > 0) {
        // wait for content layout + Lenis, then restore without animation
        let tries = 0;
        const restore = () => {
          if (document.documentElement.scrollHeight - window.innerHeight >= y - 4) {
            smoothScrollTo(y, { immediate: true });
          } else if (tries++ < 30) {
            requestAnimationFrame(restore);
          }
        };
        requestAnimationFrame(restore);
      }
    }

    return () => window.removeEventListener("scroll", save);
  }, []);

  return null;
}
