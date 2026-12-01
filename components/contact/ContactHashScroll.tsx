"use client";

import { useEffect } from "react";
import { smoothScrollTo } from "@/lib/scroll/smoothScrollTo";

/**
 * Makes the homepage `#contact` target behave smoothly without touching the
 * approved hero nav:
 *  - arriving at `/#contact` from another page (About, a case study) eases down
 *    to the Contact section once the layout has settled;
 *  - clicking any same-page `#contact` link (the hero's CONTACT item) is
 *    intercepted and routed through Lenis instead of a hard jump.
 * Back/forward navigations are left to HomeScrollRestoration.
 */
export function ContactHashScroll() {
  useEffect(() => {
    const nav = performance.getEntriesByType(
      "navigation"
    )[0] as PerformanceNavigationTiming | undefined;

    if (window.location.hash === "#contact" && nav?.type !== "back_forward") {
      let tries = 0;
      const run = () => {
        const el = document.getElementById("contact");
        if (el) smoothScrollTo("#contact");
        else if (tries++ < 30) requestAnimationFrame(run);
      };
      requestAnimationFrame(run);
    }

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as HTMLElement)?.closest?.("a");
      if (!a) return;
      const href = a.getAttribute("href");
      if (href !== "#contact") return;
      if (!document.getElementById("contact")) return;
      e.preventDefault();
      history.replaceState(null, "", "#contact");
      smoothScrollTo("#contact");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
