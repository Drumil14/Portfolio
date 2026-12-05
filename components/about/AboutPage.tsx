"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ABOUT, CAREER, EDUCATION, TECH_STACK, type Role } from "@/lib/about/aboutContent";
import { useMotion } from "@/components/hero/MotionContext";
import { PhotoCollection } from "./PhotoCollection";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/** One career/education entry — logo above, then org + dates, then position.
 *  Logo sits on its own line so wide wordmarks (JetSweat) and square emblems
 *  both display at their native proportions without forcing text misalignment. */
function RoleEntry({ e }: { e: Role }) {
  return (
    <li className="ab-role ab-reveal">
      {e.logo && (
        <span className="ab-role__logo" aria-hidden="true">
          <img src={e.logo} alt="" loading="lazy" decoding="async" />
        </span>
      )}
      <span className="ab-role__head">
        <span className="ab-role__org">{e.org}</span>
        <span className="ab-role__dates">{e.dates}</span>
      </span>
      <span className="ab-role__pos">{e.position}</span>
      {e.meta && <span className="ab-role__meta">{e.meta}</span>}
    </li>
  );
}

function ExperienceColumn({ data }: { data: { title: string; entries: Role[] } }) {
  return (
    <div className="ab-exp__col">
      <h2 className="ab-exp__title ab-reveal">{data.title}</h2>
      <ul className="ab-roles">
        {data.entries.map((e) => (
          <RoleEntry e={e} key={e.org + e.dates} />
        ))}
      </ul>
    </div>
  );
}

export function AboutPage() {
  const rootRef = useRef<HTMLElement>(null);
  const { motionEnabled, reducedMotion } = useMotion();
  const animate = motionEnabled && !reducedMotion;

  useGSAP(
    () => {
      if (!animate) {
        gsap.set(".ab-head__inner", { yPercent: 0 });
        gsap.set(".ab-reveal, .ab-head__eyebrow, .ab-bio p, .ab-tech2__item", { opacity: 1, y: 0 });
        return;
      }
      const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
      tl.from(".ab-head__eyebrow", { opacity: 0, y: 12, duration: 0.6 }, 0.1)
        .from(".ab-head__inner", { yPercent: 115, duration: 1.05 }, 0.15)
        .from(".ab-bio p", { opacity: 0, y: 16, duration: 0.8, stagger: 0.12 }, 0.5);

      // Calm scroll-in reveals for headings, dividers, role entries + photo.
      gsap.set(".ab-reveal", { opacity: 0, y: 24 });
      ScrollTrigger.batch(".ab-reveal", {
        start: "top 88%",
        onEnter: (els) =>
          gsap.to(els, { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: "power3.out", overwrite: true }),
      });

      // Staggered reveal for the tech-stack icons as each category enters.
      gsap.set(".ab-tech2__item", { opacity: 0, y: 18 });
      ScrollTrigger.batch(".ab-tech2__item", {
        start: "top 92%",
        onEnter: (els) =>
          gsap.to(els, { opacity: 1, y: 0, duration: 0.6, stagger: 0.045, ease: "power3.out", overwrite: true }),
      });
    },
    { scope: rootRef, dependencies: [animate] }
  );

  return (
    <article className="about" ref={rootRef}>
      <div className="about__inner">
        {/* 01 — Introduction */}
        <section className="ab-intro">
          <span className="ab-head__eyebrow">{ABOUT.eyebrow}</span>
          <h1 className="ab-head">
            <span className="ab-head__mask">
              <span className="ab-head__inner">{ABOUT.headline}</span>
            </span>
          </h1>
          <div className="ab-col ab-bio">
            {ABOUT.bio.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </section>

        {/* 03 — Interactive personal photo collection */}
        <div className="ab-reveal">
          <PhotoCollection />
        </div>
      </div>

      {/* 04 / 05 / 06 — wider editorial composition (breaks out past the reading
          column): Career + Education side by side, then the tech-stack grid. */}
      <div className="about__wide">
        <section className="ab-exp" aria-label="Career and education">
          <div className="ab-exp__grid">
            <ExperienceColumn data={CAREER} />
            <ExperienceColumn data={EDUCATION} />
          </div>
        </section>

        <section className="ab-tech2" aria-label="Tech stack">
          <h2 className="ab-tech2__title ab-reveal">{TECH_STACK.title}</h2>
          <div className="ab-tech2__cols">
            {TECH_STACK.groups.map((g) => (
              <div className="ab-tech2__group" key={g.label}>
                <span className="ab-tech2__label ab-reveal">{g.label}</span>
                <div className="ab-tech2__items">
                  {g.items.map((it) => (
                    <div className="ab-tech2__item" key={it.name}>
                      <span className="ab-tech2__icon" aria-hidden="true">
                        {it.icon ? (
                          <img src={`/about/logos/tech/${it.icon}.svg`} alt="" loading="lazy" decoding="async" />
                        ) : (
                          it.name[0]
                        )}
                      </span>
                      <span className="ab-tech2__name">{it.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
      {/* The closing wordmark now comes from the global <SiteFooter/> (mounted in
          the route), so it is never duplicated here. */}
    </article>
  );
}
