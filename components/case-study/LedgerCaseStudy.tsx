"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LEDGER } from "@/lib/work/case-studies/ledger";
import { useMotion } from "@/components/hero/MotionContext";
import { registerGlassLayer, markGlassDirty } from "@/lib/glass/glassRegistry";
import { drawGlassTextEl } from "@/lib/glass/rasterizeText";
import { CaseStudyNav } from "./CaseStudyNav";
import { MobileFrame } from "./MobileFrame";
import { MobileShowcase } from "./MobileShowcase";
import { SpendingViz } from "./SpendingViz";
import { LedgerArchitecture } from "./LedgerArchitecture";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

function ChapterHeading({ index, label }: { index: string; label: string }) {
  return (
    <div className="cs-chapter cs-reveal">
      <span className="cs-chapter__index">{index}</span>
      <span className="cs-chapter__rule" aria-hidden="true" />
      <h2 className="cs-chapter__label">{label}</h2>
    </div>
  );
}

export function LedgerCaseStudy() {
  const cs = LEDGER;
  const articleRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const { glassRendering, motionEnabled, reducedMotion } = useMotion();
  const animate = motionEnabled && !reducedMotion;
  const glassTitle = glassRendering;

  useEffect(() => {
    if (!glassTitle) return;
    const paint = (ctx: CanvasRenderingContext2D) => {
      const root = titleRef.current;
      if (!root) return;
      const inner = root.querySelector<HTMLElement>(".cs-open__title-inner");
      const mask = root.querySelector<HTMLElement>(".cs-open__title-mask");
      if (!inner || !mask) return;
      const mr = mask.getBoundingClientRect();
      if (mr.width < 1 || mr.bottom < 0 || mr.top > window.innerHeight) return;
      ctx.save();
      ctx.beginPath();
      ctx.rect(mr.left - 6, mr.top - 6, mr.width + 12, mr.height + 12);
      ctx.clip();
      ctx.fillStyle = "#151515";
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      drawGlassTextEl(ctx, inner, inner.textContent ?? "", 1);
      ctx.restore();
    };
    const unregister = registerGlassLayer("cs-title", paint);
    markGlassDirty();
    return () => {
      unregister();
      markGlassDirty();
    };
  }, [glassTitle]);

  useGSAP(
    () => {
      if (!animate) {
        gsap.set(".cs-reveal, .cs-reveal-up", { opacity: 1, y: 0 });
        gsap.set(".cs-open__title-inner, .cs-statement-inner", { yPercent: 0 });
        return;
      }
      gsap.from(".cs-open__title-inner", {
        yPercent: 115,
        duration: 0.9,
        ease: "power4.out",
        delay: 0.1,
        onUpdate: markGlassDirty,
        onComplete: markGlassDirty,
      });
      gsap.from(".cs-open__meta .cs-reveal-up", {
        y: 18,
        opacity: 0,
        duration: 0.7,
        stagger: 0.07,
        ease: "power3.out",
        delay: 0.25,
      });
      gsap.set(".cs-reveal", { opacity: 0, y: 26 });
      ScrollTrigger.batch(".cs-reveal", {
        start: "top 86%",
        onEnter: (els) =>
          gsap.to(els, { y: 0, opacity: 1, duration: 0.7, stagger: 0.08, ease: "power3.out", overwrite: true }),
      });
      // masked reveal for the editorial statement
      gsap.from(".cs-statement-inner", {
        yPercent: 110,
        duration: 1,
        ease: "power4.out",
        scrollTrigger: { trigger: ".cs-statement", start: "top 80%" },
      });
    },
    { scope: articleRef, dependencies: [animate] }
  );

  const links = [
    cs.meta.links.live && { label: "Live Project", href: cs.meta.links.live },
    cs.meta.links.github && { label: "GitHub", href: cs.meta.links.github },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <article className="cs cs--ledger" ref={articleRef}>
      <CaseStudyNav chapters={cs.chapters} articleRef={articleRef} />

      {/* 01 — Opening (portrait-forward) */}
      <header className="cs-open lg-open" id="overview">
        <div className="cs-open__left lg-open__left">
          <span className="cs-open__eyebrow cs-reveal-up">
            Case Study <span className="cs-open__eyebrow-num">{cs.meta.number} / {cs.meta.total}</span>
          </span>
          <h1 className="cs-open__title lg-open__title" ref={titleRef} style={glassTitle ? { opacity: 0 } : undefined}>
            <span className="cs-open__title-mask">
              <span className="cs-open__title-inner">{cs.meta.title}</span>
            </span>
          </h1>
          <p className="cs-open__intro cs-reveal-up">{cs.meta.intro}</p>

          <dl className="cs-open__meta">
            <div className="cs-open__meta-row cs-reveal-up">
              <dt>Role</dt>
              <dd>{cs.meta.role}</dd>
            </div>
            <div className="cs-open__meta-row cs-reveal-up">
              <dt>Technology</dt>
              <dd>{cs.meta.tech.join(", ")}</dd>
            </div>
          </dl>

          {links.length > 0 && (
            <div className="cs-open__links cs-reveal-up">
              {links.map((l) => (
                <a key={l.label} className="cs-link" href={l.href} target="_blank" rel="noopener noreferrer">
                  <span className="cs-link__label">{l.label}</span>
                  <span className="cs-link__arrow" aria-hidden="true">↗</span>
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="lg-open__showcase cs-reveal">
          {cs.heroScreens.map((m, i) => (
            <MobileFrame media={m} className={`lg-open__phone lg-open__phone--${i}`} key={i} />
          ))}
        </div>
      </header>

      {/* 02 — The Idea */}
      <div className="cs-body">
        <section className="cs-section" id="idea">
          <ChapterHeading index="02" label="The Idea" />
          <div className="cs-statement lg-statement">
            <span className="cs-statement-mask">
              <span className="cs-statement-inner">{cs.idea.statement}</span>
            </span>
          </div>
          <p className="cs-lead cs-reveal lg-idea__lead">{cs.idea.lead}</p>
          <div className="lg-principles">
            {cs.idea.principles.map((p, i) => (
              <div className="lg-principle cs-reveal" key={p.title}>
                <span className="lg-principle__num">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="lg-principle__title">{p.title}</h3>
                <p className="lg-principle__body">{p.body}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 03 — The Experience (signature) */}
      <section className="cs-section cs-section--bleed" id="experience">
        <div className="cs-body">
          <ChapterHeading index="03" label="The Experience" />
          <p className="cs-lead cs-reveal">{cs.experience.lead}</p>
        </div>
        <MobileShowcase features={cs.experience.features} />
      </section>

      {/* 04 — Visualize Spend */}
      <div className="cs-body">
        <section className="cs-section" id="visualize">
          <ChapterHeading index="04" label="Visualize Spend" />
          <p className="cs-lead cs-reveal">{cs.visualize.lead}</p>
          <p className="cs-prose cs-reveal">{cs.visualize.body}</p>
          <div className="cs-reveal">
            <SpendingViz
              categories={cs.visualize.categories}
              total={cs.visualize.total}
              dataLabel={cs.visualize.dataLabel}
            />
          </div>
        </section>
      </div>

      {/* 05 — Engineering */}
      <div className="cs-body">
        <section className="cs-section" id="engineering">
          <ChapterHeading index="05" label="Engineering" />
          <p className="cs-lead cs-reveal">{cs.engineering.lead}</p>
          <p className="cs-prose cs-reveal">{cs.engineering.body}</p>
          <div className="cs-reveal">
            <LedgerArchitecture nodes={cs.engineering.nodes} edges={cs.engineering.edges} />
          </div>
          <p className="fg-caption cs-reveal">{cs.engineering.note}</p>
          <div className="fg-stack cs-reveal">
            <span className="fg-stack__label">Stack</span>
            <div className="fg-stack__chips">
              {cs.engineering.stack.map((t) => (
                <span className="arch__chip" key={t}>{t}</span>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Ending — end of selected work */}
      <footer className="lg-end">
        <span className="lg-end__eyebrow cs-reveal">{cs.ending.headline}</span>
        <p className="lg-end__sub cs-reveal">{cs.ending.sub}</p>
        <Link href="/#work" className="lg-end__back cs-reveal">
          <span className="lg-end__back-arrow" aria-hidden="true">←</span>
          <span>{cs.ending.backLabel}</span>
        </Link>
      </footer>
    </article>
  );
}
