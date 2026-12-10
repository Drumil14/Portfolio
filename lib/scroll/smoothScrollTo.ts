import type Lenis from "lenis";

/**
 * Bridge so any component can scroll programmatically through the single Lenis
 * instance (set by <SmoothScroll/>), falling back to native scrolling when
 * smooth scroll is disabled (reduced motion / motion off).
 */

let instance: Lenis | null = null;

export function setLenis(l: Lenis | null) {
  instance = l;
}

/** The active Lenis instance, or null when smooth scroll is disabled. */
export function getLenis(): Lenis | null {
  return instance;
}

export function smoothScrollTo(
  target: string | HTMLElement | number,
  opts: { offset?: number; immediate?: boolean; force?: boolean } = {}
) {
  const offset = opts.offset ?? 0;
  const immediate = opts.immediate ?? false;
  const force = opts.force ?? false;
  if (instance) {
    instance.scrollTo(target, { offset, duration: immediate ? 0 : 1.0, immediate, force });
    return;
  }
  if (typeof target === "number") {
    window.scrollTo({ top: target + offset, behavior: immediate ? "auto" : "smooth" });
    return;
  }
  const el =
    typeof target === "string"
      ? document.querySelector<HTMLElement>(target)
      : target;
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({ top, behavior: immediate ? "auto" : "smooth" });
}
