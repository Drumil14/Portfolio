"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import type { Project } from "@/lib/work/projects";
import { useMotion } from "@/components/hero/MotionContext";
import { registerGlassLayer, markGlassDirty } from "@/lib/glass/glassRegistry";
import { drawGlassTextEl } from "@/lib/glass/rasterizeText";

/**
 * Left-panel project information. When `animate` is on (interactive desktop),
 * each project change plays a cinematic reveal: the number and title do a
 * masked vertical reveal, the description and metadata stagger in. useGSAP
 * reverts the previous timeline on each change, so fast scrolling can't leave
 * overlapping animations or stale content. In static mode (reduced motion /
 * mobile), everything renders plainly.
 */

interface ProjectInfoProps {
  project: Project;
  total: number;
  animate?: boolean;
}

interface LinkDef {
  label: string;
  href: string;
  internal?: boolean;
}

export function ProjectInfo({ project, total, animate = false }: ProjectInfoProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { glassRendering } = useMotion();

  // The global lens refracts the project title (the prominent display type).
  // When the glass is rendering it, the DOM title is hidden and drawn into the
  // shared scene instead — reusing the single global glass instance.
  const glassTitle = animate && glassRendering;

  const links: LinkDef[] = [];
  if (project.links.caseStudy)
    links.push({ label: "View Case Study", href: project.links.caseStudy, internal: true });
  if (project.links.live) links.push({ label: "Live Project", href: project.links.live });
  if (project.links.github) links.push({ label: "GitHub", href: project.links.github });

  // Cinematic reveal on every project change. Built to be interruption-proof:
  // the baseline state is always visible, so if a fast scroll kills a timeline
  // mid-flight the panel can never be left with stale/hidden content.
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const q = (s: string) => Array.from(root.querySelectorAll<HTMLElement>(s));
    const num = q(".work-info__num-inner");
    const title = q(".work-info__title-inner");
    const desc = q(".work-info__desc");
    const rows = q(".work-info__meta-row");
    const links = q(".work-info__links > *");
    const all = [...num, ...title, ...desc, ...rows, ...links];

    if (!animate) {
      gsap.set(all, { clearProps: "all" });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.set(all, { clearProps: "all" }); // visible baseline
      const tl = gsap.timeline({
        defaults: { ease: "power4.out" },
        // keep the refracted title in sync with its masked reveal
        onUpdate: glassTitle ? markGlassDirty : undefined,
      });
      tl.from(num, { yPercent: 100, duration: 0.5 }, 0)
        .from(title, { yPercent: 115, duration: 0.72 }, 0.04)
        .from(desc, { y: 18, opacity: 0, duration: 0.6 }, 0.2)
        .from(rows, { y: 14, opacity: 0, duration: 0.55, stagger: 0.08 }, 0.28);
      if (links.length) {
        tl.from(links, { y: 12, opacity: 0, duration: 0.5, stagger: 0.07 }, 0.38);
      }
    }, ref);

    return () => {
      ctx.revert();
      gsap.set(all, { clearProps: "all" }); // guarantee visible on interrupt
    };
  }, [project.slug, animate, glassTitle]);

  // Register the title with the single global glass instance (no new engine).
  useEffect(() => {
    if (!glassTitle) return;
    const paint = (ctx: CanvasRenderingContext2D) => {
      const root = ref.current;
      if (!root) return;
      const inner = root.querySelector<HTMLElement>(".work-info__title-inner");
      const mask = root.querySelector<HTMLElement>(".work-info__title-mask");
      if (!inner || !mask) return;
      const mr = mask.getBoundingClientRect();
      if (mr.width < 1 || mr.bottom < 0 || mr.top > window.innerHeight) return;
      ctx.save();
      ctx.beginPath();
      ctx.rect(mr.left - 4, mr.top - 4, mr.width + 8, mr.height + 8);
      ctx.clip();
      ctx.fillStyle = "#151515";
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      drawGlassTextEl(ctx, inner, inner.textContent ?? "", 1);
      ctx.restore();
    };
    const unregister = registerGlassLayer("work-title", paint);
    markGlassDirty();
    return () => {
      unregister();
      markGlassDirty();
    };
  }, [glassTitle]);

  return (
    <div className="work-info" ref={ref}>
      <div className="work-info__num">
        <span className="work-info__num-mask">
          <span className="work-info__num-inner">{project.number}</span>
        </span>
        <span className="work-info__num-total">/ {String(total).padStart(2, "0")}</span>
      </div>

      <h3
        className="work-info__title"
        style={glassTitle ? { opacity: 0 } : undefined}
      >
        <span className="work-info__title-mask">
          <span className="work-info__title-inner">{project.name}</span>
        </span>
      </h3>

      <p className="work-info__desc">{project.description}</p>

      <div className="work-info__meta">
        <div className="work-info__meta-row">
          <span className="work-info__meta-label">Category</span>
          <span className="work-info__meta-value">{project.category}</span>
        </div>
        <div className="work-info__meta-row">
          <span className="work-info__meta-label">Technology</span>
          <span className="work-info__meta-value">{project.tech.join(", ")}</span>
        </div>
      </div>

      {links.length > 0 && (
        <div className="work-info__links">
          {links.map((l) =>
            l.internal ? (
              <Link key={l.label} className="work-link work-link--internal" href={l.href}>
                <span className="work-link__label">{l.label}</span>
                <span className="work-link__arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            ) : (
              <a
                key={l.label}
                className="work-link"
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="work-link__label">{l.label}</span>
                <span className="work-link__arrow" aria-hidden="true">
                  ↗
                </span>
              </a>
            )
          )}
        </div>
      )}
    </div>
  );
}
