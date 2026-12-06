import gsap from "gsap";
import { ROLE_WORDS } from "./heroContent";

const HOLD_SECONDS = 3.4;

/**
 * Drives the rotating first word of the headline. Four DISTINCT, choreographed
 * transitions — one per word pair — built purely from per-character translate +
 * opacity + stagger (no scale/rotate/clip-path), so the global glass rasteriser
 * reproduces them faithfully (it reads each char's rect, opacity, and clips to
 * the fixed-height box). ENGINEER is a separate stationary element, never touched.
 *
 * Every word (current + incoming) is absolutely pinned to the same box-bottom
 * anchor via CSS, so all titles settle on an identical baseline with zero layout
 * shift, and the final state is transform:none/opacity:1 — no post-anim drift.
 *
 * `version` increments on every visual change so the WebGL type texture knows
 * when to re-rasterise; at rest it is stable (no needless GPU uploads).
 */
export class HeadlineController {
  version = 0;

  private firstEl: HTMLElement;
  private wordEl: HTMLElement;
  private index = 0;
  private motion = true;
  private destroyed = false;
  private tl: gsap.core.Timeline | null = null;
  private holdCall: gsap.core.Tween | null = null;

  constructor(firstEl: HTMLElement) {
    this.firstEl = firstEl;
    this.wordEl = this.makeWord(ROLE_WORDS[0]);
    this.firstEl.appendChild(this.wordEl);
  }

  setMotion(enabled: boolean) {
    if (enabled === this.motion && this.version > 0) return;
    this.motion = enabled;
    this.clearTimers();
    if (enabled) {
      this.queueNext();
    } else {
      // Settle to the first title, fully revealed, no animation. Kill any
      // in-flight transition and rebuild a single clean word so a mid-rotation
      // toggle can't leave a frozen frame or a leftover incoming span.
      this.tl?.kill();
      this.tl = null;
      this.firstEl.innerHTML = "";
      this.wordEl = this.makeWord(ROLE_WORDS[0]);
      this.firstEl.appendChild(this.wordEl);
      this.index = 0;
      gsap.set(this.chars(this.wordEl), { xPercent: 0, yPercent: 0, opacity: 1 });
      this.bump();
    }
  }

  destroy() {
    this.destroyed = true;
    this.clearTimers();
    this.tl?.kill();
  }

  // --- internals ---

  private makeWord(word: string): HTMLElement {
    const el = document.createElement("span");
    el.className = "hero__hl-word";
    for (const ch of word) {
      const span = document.createElement("span");
      span.className = "hero__hl-char";
      span.setAttribute("data-hl-char", "");
      span.textContent = ch;
      el.appendChild(span);
    }
    return el;
  }

  private chars(el: HTMLElement): HTMLElement[] {
    return Array.from(el.querySelectorAll<HTMLElement>("[data-hl-char]"));
  }

  private clearTimers() {
    this.holdCall?.kill();
    this.holdCall = null;
  }

  private bump = () => {
    this.version = (this.version + 1) % 1e9;
  };

  private queueNext() {
    this.holdCall = gsap.delayedCall(HOLD_SECONDS, () => this.transition());
  }

  private transition() {
    if (this.destroyed || !this.motion) return;

    const fromIndex = this.index;
    const nextIndex = (this.index + 1) % ROLE_WORDS.length;
    const outgoing = this.chars(this.wordEl);

    const incoming = this.makeWord(ROLE_WORDS[nextIndex]);
    this.firstEl.appendChild(incoming);
    const inChars = this.chars(incoming);

    this.tl = gsap.timeline({
      onUpdate: this.bump,
      onComplete: () => {
        this.wordEl.remove();
        this.wordEl = incoming;
        this.index = nextIndex;
        this.bump();
        if (this.motion && !this.destroyed) this.queueNext();
      },
    });

    // One distinct sequence per pair (DESIGN → FRONTEND → FULL-STACK → SOFTWARE
    // → DESIGN). All within 0.8–1.1s, eased with power curves (no overshoot).
    switch (fromIndex) {
      case 0:
        this.horizontalReveal(outgoing, inChars);
        break;
      case 1:
        this.sequentialChars(outgoing, inChars);
        break;
      case 2:
        this.verticalSplit(outgoing, inChars);
        break;
      default:
        this.centerOut(outgoing, inChars);
    }

    this.bump();
  }

  /** DESIGN → FRONTEND: horizontal masked reveal — the outgoing word clears off
   *  to the left (fully faded before the incoming becomes legible) while the
   *  incoming sweeps in from the right, both left-to-right. The large opposite
   *  travel + the delayed, sequenced fade keep the two words spatially apart, so
   *  there is never a same-position overlap (no ghosting). */
  private horizontalReveal(out: HTMLElement[], inn: HTMLElement[]) {
    this.tl!
      .to(out, {
        xPercent: -115,
        opacity: 0,
        duration: 0.46,
        ease: "power2.in",
        stagger: { each: 0.03, from: "start" },
      }, 0)
      .fromTo(inn,
        { xPercent: 115, opacity: 0 },
        {
          xPercent: 0,
          opacity: 1,
          duration: 0.6,
          ease: "power3.out",
          stagger: { each: 0.035, from: "start" },
        }, 0.28);
  }

  /** FRONTEND → FULL-STACK: refined sequential character transformation — each
   *  letter lifts out and the next drops into the same baseline, one by one. */
  private sequentialChars(out: HTMLElement[], inn: HTMLElement[]) {
    this.tl!
      .to(out, {
        yPercent: -120,
        opacity: 0,
        duration: 0.5,
        ease: "power3.in",
        stagger: { each: 0.04, from: "start" },
      }, 0)
      .fromTo(inn,
        { yPercent: 120, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.55,
          ease: "power3.out",
          stagger: { each: 0.045, from: "start" },
        }, 0.1);
  }

  /** FULL-STACK → SOFTWARE: cinematic vertical split — outgoing letters part
   *  (alternating up/down) while incoming letters converge from the opposite
   *  sides into the baseline. Complementary masked halves. */
  private verticalSplit(out: HTMLElement[], inn: HTMLElement[]) {
    this.tl!
      .to(out, {
        yPercent: (i: number) => (i % 2 ? 125 : -125),
        opacity: 0,
        duration: 0.6,
        ease: "power2.inOut",
        stagger: { each: 0.012, from: "start" },
      }, 0)
      .fromTo(inn,
        { yPercent: (i: number) => (i % 2 ? -120 : 120), opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.68,
          ease: "power3.out",
          stagger: { each: 0.02, from: "center" },
        }, 0.16);
  }

  /** SOFTWARE → DESIGN: center-out reveal — the word resolves from its middle
   *  outward, incoming rising into place expanding from the centre. */
  private centerOut(out: HTMLElement[], inn: HTMLElement[]) {
    this.tl!
      .to(out, {
        yPercent: -110,
        opacity: 0,
        duration: 0.5,
        ease: "power2.in",
        stagger: { each: 0.04, from: "center" },
      }, 0)
      .fromTo(inn,
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.6,
          ease: "power3.out",
          stagger: { each: 0.045, from: "center" },
        }, 0.12);
  }
}
