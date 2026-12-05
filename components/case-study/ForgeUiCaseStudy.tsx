"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FORGEUI } from "@/lib/work/case-studies/forgeui";
import { useMotion } from "@/components/hero/MotionContext";
import { registerGlassLayer, markGlassDirty } from "@/lib/glass/glassRegistry";
import { drawGlassTextEl } from "@/lib/glass/rasterizeText";
import { MediaFrame } from "./MediaFrame";
import { CaseStudyNav } from "./CaseStudyNav";
import { TransformBench } from "./TransformBench";
import { VerifyInspector } from "./VerifyInspector";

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

export function ForgeUiCaseStudy() {
  const cs = FORGEUI;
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
        gsap.set(".cs-open__title-inner", { yPercent: 0 });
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
      gsap.from(".cs-open__bar .cs-reveal-up", {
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
    },
    { scope: articleRef, dependencies: [animate] }
  );

  const links = [
    cs.meta.links.live && { label: "Live Project", href: cs.meta.links.live },
    cs.meta.links.github && { label: "GitHub", href: cs.meta.links.github },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <article className="cs cs--forgeui" ref={articleRef}>
      <CaseStudyNav chapters={cs.chapters} articleRef={articleRef} />

      {/* 01 — Overview */}
      <header className="cs-open cs-open--masthead" id="overview">
        <div className="cs-open__head">
          <span className="cs-open__eyebrow cs-reveal-up">
            Case Study <span className="cs-open__eyebrow-num">{cs.meta.number} / {cs.meta.total}</span>
          </span>
          <h1 className="cs-open__title" ref={titleRef} style={glassTitle ? { opacity: 0 } : undefined}>
            <span className="cs-open__title-mask">
              <span className="cs-open__title-inner">{cs.meta.title}</span>
            </span>
          </h1>
          <p className="cs-open__intro cs-reveal-up">{cs.meta.intro}</p>

          <div className="cs-open__bar">
            <dl className="cs-open__facts">
              <div className="cs-open__fact cs-reveal-up">
                <dt>Role</dt>
                <dd>{cs.meta.role}</dd>
              </div>
              <div className="cs-open__fact cs-reveal-up">
                <dt>Category</dt>
                <dd>{cs.meta.category}</dd>
              </div>
              <div className="cs-open__fact cs-reveal-up">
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
        </div>

        <div className="cs-open__stage cs-reveal">
          <MediaFrame media={cs.heroMedia} className="cs-open__media" />
        </div>
      </header>

      <div className="cs-body">
        <section className="cs-section cs-section--narrow" aria-label="Overview">
          <p className="cs-lead cs-reveal">{cs.overview.lead}</p>
          {cs.overview.body.map((p, i) => (
            <p className="cs-prose cs-reveal" key={i}>{p}</p>
          ))}
        </section>
      </div>

      {/* 02 — The Transform Bench (signature) */}
      <section className="cs-section cs-section--bleed" id="bench">
        <div className="cs-body">
          <ChapterHeading index="02" label="The Transform Bench" />
          <p className="cs-lead cs-reveal">{cs.bench.lead}</p>
          <div className="cs-reveal">
            <TransformBench stages={cs.bench.stages} />
          </div>
          <p className="fg-caption cs-reveal">{cs.bench.caption}</p>
        </div>
      </section>

      {/* 03 — The Verifier */}
      <div className="cs-body">
        <section className="cs-section" id="verify">
          <ChapterHeading index="03" label="The Verifier" />
          <p className="cs-lead cs-reveal">{cs.verify.lead}</p>
          <p className="cs-prose cs-reveal">{cs.verify.body}</p>
          <div className="cs-reveal">
            <VerifyInspector modes={cs.verify.modes} budgetNote={cs.verify.budgetNote} />
          </div>
        </section>
      </div>

      {/* 04 — Architecture */}
      <div className="cs-body">
        <section className="cs-section" id="architecture">
          <ChapterHeading index="04" label="Architecture" />
          <p className="cs-lead cs-reveal">{cs.architecture.lead}</p>
          <p className="cs-prose cs-reveal">{cs.architecture.body}</p>

          <div className="fg-pkgs cs-reveal">
            {[0, 1, 2].map((tier) => (
              <div className={`fg-pkgs__tier fg-pkgs__tier--${tier}`} key={tier}>
                {cs.architecture.packages
                  .filter((p) => p.tier === tier)
                  .map((p) => (
                    <div className="fg-pkg" key={p.name}>
                      <div className="fg-pkg__head">
                        <span className="fg-pkg__name">{p.name}</span>
                        <span className="fg-pkg__dep">{p.depends}</span>
                      </div>
                      <p className="fg-pkg__role">{p.role}</p>
                    </div>
                  ))}
              </div>
            ))}
          </div>

          <p className="fg-caption cs-reveal">{cs.architecture.note}</p>

          <div className="fg-stack cs-reveal">
            <span className="fg-stack__label">Stack</span>
            <div className="fg-stack__chips">
              {cs.architecture.stack.map((t) => (
                <span className="arch__chip" key={t}>{t}</span>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Ending */}
      <footer className="cs-end">
        <div className="cs-end__meta cs-reveal">
          <span className="cs-end__eyebrow">Next Project — {cs.meta.next.number} / {cs.meta.total}</span>
        </div>
        <div className="cs-end__next cs-reveal">
          <span className={`cs-end__name${cs.meta.next.available ? "" : " cs-end__name--soon"}`} aria-disabled={!cs.meta.next.available}>
            {cs.meta.next.name}
          </span>
          <span className="cs-end__arrow" aria-hidden="true">→</span>
          {!cs.meta.next.available && <span className="cs-end__soon-tag">Case study in progress</span>}
        </div>
        <MediaFrame media={{ kind: "placeholder", label: cs.meta.next.name, aspect: "21 / 9" }} className="cs-end__media cs-reveal" />
        <Link href="/#work" className="cs-back cs-reveal">
          <span className="cs-back__arrow" aria-hidden="true">←</span>
          <span>Back to Work</span>
        </Link>
      </footer>
    </article>
  );
}
