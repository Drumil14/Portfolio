import gsap from "gsap";
import { ROLE_WORDS } from "./heroContent";

const SCRAMBLE_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const HOLD_SECONDS = 3;

/**
 * Drives the rotating first word of the headline: a cinematic masked-reveal
 * transition (vertical character movement + stagger + brief scramble). ENGINEER
 * is a separate stationary element and is never touched here.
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
  private scrambleRaf = 0;

  constructor(firstEl: HTMLElement) {
    this.firstEl = firstEl;
    this.wordEl = document.createElement("span");
    this.wordEl.className = "hero__hl-word";
    this.firstEl.appendChild(this.wordEl);
    this.renderWord(ROLE_WORDS[0]);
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
      // toggle can't leave a frozen scramble or a leftover incoming span.
      this.tl?.kill();
      this.tl = null;
      this.firstEl.innerHTML = "";
      this.wordEl = document.createElement("span");
      this.wordEl.className = "hero__hl-word";
      this.firstEl.appendChild(this.wordEl);
      this.index = 0;
      this.renderWord(ROLE_WORDS[0]);
      gsap.set(this.chars(), { yPercent: 0, opacity: 1 });
      this.bump();
    }
  }

  destroy() {
    this.destroyed = true;
    this.clearTimers();
    this.tl?.kill();
  }

  // --- internals ---

  private chars(): HTMLElement[] {
    return Array.from(
      this.wordEl.querySelectorAll<HTMLElement>("[data-hl-char]")
    );
  }

  private renderWord(word: string) {
    this.wordEl.innerHTML = "";
    for (const ch of word) {
      const span = document.createElement("span");
      span.className = "hero__hl-char";
      span.setAttribute("data-hl-char", "");
      span.textContent = ch;
      this.wordEl.appendChild(span);
    }
  }

  private clearTimers() {
    this.holdCall?.kill();
    this.holdCall = null;
    if (this.scrambleRaf) cancelAnimationFrame(this.scrambleRaf);
    this.scrambleRaf = 0;
  }

  private bump = () => {
    this.version = (this.version + 1) % 1e9;
  };

  private queueNext() {
    this.holdCall = gsap.delayedCall(HOLD_SECONDS, () => this.transition());
  }

  private transition() {
    if (this.destroyed || !this.motion) return;
    const outgoing = this.chars();
    const nextIndex = (this.index + 1) % ROLE_WORDS.length;
    const nextWord = ROLE_WORDS[nextIndex];

    // Build the incoming word in a second span, stacked in the same clip box.
    const incoming = document.createElement("span");
    incoming.className = "hero__hl-word hero__hl-word--incoming";
    for (const ch of nextWord) {
      const span = document.createElement("span");
      span.className = "hero__hl-char";
      span.setAttribute("data-hl-char", "");
      span.textContent = ch;
      incoming.appendChild(span);
    }
    this.firstEl.appendChild(incoming);
    const inChars = Array.from(
      incoming.querySelectorAll<HTMLElement>("[data-hl-char]")
    );
    const finals = nextWord.split("");

    this.tl = gsap.timeline({
      onUpdate: this.bump,
      onComplete: () => {
        this.wordEl.remove();
        this.wordEl = incoming;
        this.wordEl.classList.remove("hero__hl-word--incoming");
        this.index = nextIndex;
        this.bump();
        if (this.motion && !this.destroyed) this.queueNext();
      },
    });

    // Outgoing: lift up out of the mask, staggered.
    this.tl.to(
      outgoing,
      {
        yPercent: -115,
        opacity: 0,
        duration: 0.5,
        ease: "power3.in",
        stagger: 0.028,
      },
      0
    );

    // Incoming: rise from below the mask into place, staggered.
    this.tl.fromTo(
      inChars,
      { yPercent: 118, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 0.62,
        ease: "power4.out",
        stagger: 0.04,
      },
      0.16
    );

    this.runScramble(inChars, finals);
  }

  /** Brief per-character scramble that settles left-to-right. */
  private runScramble(chars: HTMLElement[], finals: string[]) {
    const start = performance.now();
    const settleBase = 230; // ms
    const perChar = 46;
    const swapEvery = 46; // ms between random glyph swaps
    let lastSwap = 0;

    const tick = () => {
      if (this.destroyed) return;
      const t = performance.now() - start;
      const doSwap = t - lastSwap >= swapEvery;
      if (doSwap) lastSwap = t;
      let active = false;
      chars.forEach((c, i) => {
        const settleAt = settleBase + i * perChar;
        const fixed = finals[i] === " " || finals[i] === "-";
        if (t < settleAt && !fixed) {
          active = true;
          if (doSwap) {
            c.textContent =
              SCRAMBLE_GLYPHS[(Math.random() * SCRAMBLE_GLYPHS.length) | 0];
          }
        } else if (c.textContent !== finals[i]) {
          c.textContent = finals[i];
        }
      });
      if (doSwap) this.bump();
      if (active) this.scrambleRaf = requestAnimationFrame(tick);
      else {
        chars.forEach((c, i) => (c.textContent = finals[i]));
        this.bump();
      }
    };
    tick();
  }
}
