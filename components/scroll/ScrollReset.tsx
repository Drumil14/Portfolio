"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getLenis } from "@/lib/scroll/smoothScrollTo";
import { markGlassDirty } from "@/lib/glass/glassRegistry";

/**
 * Coordinates scroll position with client-side navigation.
 *
 * A single persistent Lenis instance (see <SmoothScroll/>) drives scrolling for
 * the whole site and survives soft navigations. On a forward route change Next
 * scrolls the window to the top, but Lenis still holds the previous route's
 * scroll offset and reverts to it on the next frame — so a new case study opened
 * from "Next Project" lands at the BOTTOM. This resets scroll to the top for
 * forward navigations into a sub-page (a case study or About), before paint, so
 * there is no visible jump or flash, and keeps Lenis + native scroll in sync.
 *
 * Deliberately NOT touched (preserving existing behaviour):
 *  - Back/forward navigations (detected via `popstate`) — the previous scroll
 *    position is restored; Lenis is only re-synced to the page, never forced up.
 *  - The homepage and any `#hash` target (/#work, /#contact) — handled by
 *    <HomeScrollRestoration/>, <ContactHashScroll/> and Next's hash scrolling.
 */

// useLayoutEffect on the client (reset before paint → no flash); useEffect on
// the server to avoid the SSR warning. Chosen once from a stable condition.
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function ScrollReset() {
  const pathname = usePathname();
  const isPop = useRef(false);
  const prevPath = useRef<string | null>(null);

  // Flag back/forward navigations so we don't fight scroll restoration.
  useEffect(() => {
    const onPop = () => {
      isPop.current = true;
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useIsomorphicLayoutEffect(() => {
    const prev = prevPath.current;
    prevPath.current = pathname;
    const wasPop = isPop.current;
    isPop.current = false;

    const lenis = getLenis();

    // Direct load / first paint: the browser already opens at the top.
    if (prev === null) return;

    // Back/forward: let the router restore the previous position; only re-sync
    // Lenis to wherever the page settles (resize() resyncs its target/animated
    // scroll to the actual browser scroll) so it doesn't override the restore.
    if (wasPop) {
      if (lenis) requestAnimationFrame(() => lenis.resize());
      return;
    }

    // Homepage + hash targets manage their own scrolling (anchors, restoration).
    if (pathname === "/" || window.location.hash) return;

    // Forward navigation into a sub-page (case study / About): open at the top,
    // before paint, with native + Lenis in agreement so neither reverts.
    window.scrollTo(0, 0);
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });

    // The new layout is mounted now (child effects ran first) — recompute all
    // trigger positions against the reset scroll and repaint the glass scene.
    ScrollTrigger.refresh();
    markGlassDirty();
  }, [pathname]);

  return null;
}
