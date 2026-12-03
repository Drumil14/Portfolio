"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ORBIT } from "@/lib/work/case-studies/orbit";
import { useMotion } from "@/components/hero/MotionContext";
import { registerGlassLayer, markGlassDirty } from "@/lib/glass/glassRegistry";
import { drawGlassTextEl } from "@/lib/glass/rasterizeText";
import { MediaFrame } from "./MediaFrame";
import { CaseStudyNav } from "./CaseStudyNav";
import { ProblemDiagram } from "./ProblemDiagram";
import { ProductEcosystem } from "./ProductEcosystem";
import { DesignGallery } from "./DesignGallery";
import { ArchitectureDiagram } from "./ArchitectureDiagram";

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

export function OrbitCaseStudy() {
  const cs = ORBIT;
  const articleRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const { glassRendering, motionEnabled, reducedMotion } = useMotion();
  const animate = motionEnabled && !reducedMotion;
  const glassTitle = glassRendering;

  // Register the oversized Orbit title with the single global glass instance.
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

  // Entrance choreography — varied, scroll-driven, with moments of stillness.
  useGSAP(
    () => {
      if (!animate) {
        gsap.set(".cs-reveal, .cs-reveal-up", { opacity: 1, y: 0 });
        gsap.set(".cs-open__title-inner, .cs-statement-inner", { yPercent: 0 });
        return;
      }
      // opening masked title — keep the refracted copy in sync while it reveals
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
      // batched reveals per section (fade/slide in as they enter)
      gsap.set(".cs-reveal", { opacity: 0, y: 26 });
      ScrollTrigger.batch(".cs-reveal", {
        start: "top 86%",
        onEnter: (els) =>
          gsap.to(els, {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.08,
            ease: "power3.out",
            overwrite: true,
          }),
      });
      // oversized statement masked reveal
      gsap.set(".cs-statement-inner", { yPercent: 108 });
      ScrollTrigger.batch(".cs-statement-inner", {
        start: "top 82%",
        onEnter: (els) =>
          gsap.to(els, { yPercent: 0, duration: 1, ease: "power4.out", overwrite: true }),
      });
    },
    { scope: articleRef, dependencies: [animate] }
  );

  const openingLinks = [
    cs.meta.links.live && { label: "Live Project", href: cs.meta.links.live },
    cs.meta.links.github && { label: "GitHub", href: cs.meta.links.github },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <article className="cs" ref={articleRef}>
      <CaseStudyNav chapters={cs.chapters} articleRef={articleRef} />

      {/* 01 — Opening / Overview */}
      <header className="cs-open" id="overview">
        <div className="cs-open__left">
          <span className="cs-open__eyebrow cs-reveal-up">
            Case Study <span className="cs-open__eyebrow-num">{cs.meta.number} / {cs.meta.total}</span>
          </span>
          <div className="cs-open__title" ref={titleRef} style={glassTitle ? { opacity: 0 } : undefined}>
            <span className="cs-open__title-mask">
              <span className="cs-open__title-inner">{cs.meta.title}</span>
            </span>
          </div>
          <p className="cs-open__intro cs-reveal-up">{cs.meta.intro}</p>

          <dl className="cs-open__meta">
            <div className="cs-open__meta-row cs-reveal-up">
              <dt>Role</dt>
              <dd>{cs.meta.role}</dd>
            </div>
            <div className="cs-open__meta-row cs-reveal-up">
              <dt>Category</dt>
              <dd>{cs.meta.category}</dd>
            </div>
            <div className="cs-open__meta-row cs-reveal-up">
              <dt>Technology</dt>
              <dd>{cs.meta.tech.join(", ")}</dd>
            </div>
          </dl>

          {openingLinks.length > 0 && (
            <div className="cs-open__links cs-reveal-up">
              {openingLinks.map((l) => (
                <a key={l.label} className="cs-link" href={l.href} target="_blank" rel="noopener noreferrer">
                  <span className="cs-link__label">{l.label}</span>
                  <span className="cs-link__arrow" aria-hidden="true">↗</span>
                </a>
              ))}
            </div>
          )}
        </div>
        <div className="cs-open__right cs-reveal">
          <MediaFrame media={cs.heroMedia} className="cs-open__media" />
        </div>
      </header>

      <div className="cs-body">
        {/* Overview prose */}
        <section className="cs-section cs-section--narrow" aria-label="Overview">
          <p className="cs-lead cs-reveal">{cs.overview.lead}</p>
          {cs.overview.body.map((p, i) => (
            <p className="cs-prose cs-reveal" key={i}>{p}</p>
          ))}
        </section>

        {/* 02 — The Problem */}
        <section className="cs-section" id="problem">
          <ChapterHeading index="02" label="The Problem" />
          <div className="cs-statement">
            <span className="cs-statement-mask">
              <span className="cs-statement-inner">{cs.problem.statement}</span>
            </span>
          </div>
          <div className="cs-split-text">
            <p className="cs-lead cs-reveal">{cs.problem.lead}</p>
            <div className="cs-split-text__body">
              {cs.problem.body.map((p, i) => (
                <p className="cs-prose cs-reveal" key={i}>{p}</p>
              ))}
            </div>
          </div>
          <div className="cs-reveal">
            <ProblemDiagram fragments={cs.problem.fragments} unifiedLabel={cs.problem.unifiedLabel} />
          </div>
        </section>

        {/* 03 — Product Thinking */}
        <section className="cs-section" id="product-thinking">
          <ChapterHeading index="03" label="Product Thinking" />
          <p className="cs-lead cs-reveal">{cs.productThinking.lead}</p>
          {cs.productThinking.body.map((p, i) => (
            <p className="cs-prose cs-prose--wide cs-reveal" key={i}>{p}</p>
          ))}
          <div className="cs-reveal">
            <ProductEcosystem areas={cs.productThinking.areas} />
          </div>
        </section>

        {/* 04 — Design Exploration */}
        <section className="cs-section cs-section--bleed" id="design-exploration">
          <div className="cs-section__pad">
            <ChapterHeading index="04" label="Interface & Design System" />
            <p className="cs-lead cs-reveal">{cs.designExploration.lead}</p>
            {cs.designExploration.provisional && (
              <p className="cs-note cs-reveal">
                Neutral placeholders — real design artefacts to be added.
              </p>
            )}
          </div>
          <DesignGallery items={cs.designExploration.items} />
        </section>

        {/* 05 — Engineering Deep Dive */}
        <section className="cs-section" id="engineering">
          <ChapterHeading index="05" label="Engineering Deep Dive" />
          <p className="cs-lead cs-reveal">{cs.engineering.lead}</p>

          <div className="cs-sub cs-reveal">
            <h3 className="cs-sub__title">System Architecture</h3>
            <ArchitectureDiagram
              nodes={cs.engineering.architecture.nodes}
              edges={cs.engineering.architecture.edges}
              note={cs.engineering.architecture.note}
            />
          </div>

          <div className="cs-sub cs-sub--split cs-reveal">
            {cs.engineering.areas.map((area) => (
              <div className="cs-sub__col" key={area.id}>
                <h3 className="cs-sub__title">
                  {area.title}
                  {area.provisional && <span className="cs-sub__flag">To confirm from source</span>}
                </h3>
                {area.body.map((p, i) => (
                  <p className="cs-prose" key={i}>{p}</p>
                ))}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Ending */}
      <footer className="cs-end">
        <div className="cs-end__meta cs-reveal">
          <span className="cs-end__eyebrow">Next Project — {cs.meta.next.number} / {cs.meta.total}</span>
        </div>
        <div className="cs-end__next cs-reveal">
          <span
            className={`cs-end__name${cs.meta.next.available ? "" : " cs-end__name--soon"}`}
            aria-disabled={!cs.meta.next.available}
          >
            {cs.meta.next.name}
          </span>
          <span className="cs-end__arrow" aria-hidden="true">→</span>
          {!cs.meta.next.available && (
            <span className="cs-end__soon-tag">Case study in progress</span>
          )}
        </div>
        <MediaFrame
          media={{ kind: "placeholder", label: cs.meta.next.name, aspect: "21 / 9" }}
          className="cs-end__media cs-reveal"
        />
        <Link href="/#work" className="cs-back cs-reveal">
          <span className="cs-back__arrow" aria-hidden="true">←</span>
          <span>Back to Work</span>
        </Link>
      </footer>
    </article>
  );
}
