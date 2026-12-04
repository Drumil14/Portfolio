"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ABOUT, CAREER, EDUCATION, TECH_STACK, type Role } from "@/lib/about/aboutContent";
import { useMotion } from "@/components/hero/MotionContext";
import { PhotoCollection } from "./PhotoCollection";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

function RoleList({ data }: { data: { title: string; entries: Role[] } }) {
  return (
    <section className="ab-col ab-block">
      <h2 className="ab-block__title ab-reveal">{data.title}</h2>
      <ul className="ab-list">
        {data.entries.map((e) => (
          <li className="ab-list__row ab-reveal" key={e.org + e.dates}>
            <span className="ab-list__logo" aria-hidden="true">
              {e.logo ? <img src={e.logo} alt="" loading="lazy" decoding="async" /> : <span>{e.org[0]}</span>}
            </span>
            <span className="ab-list__main">
              <span className="ab-list__org">{e.org}</span>
              <span className="ab-list__pos">{e.position}</span>
            </span>
            <span className="ab-list__dates">
              <span>{e.dates}</span>
              {e.meta && <span className="ab-list__meta">{e.meta}</span>}
            </span>
          </li>
        ))}
      </ul>
    </section>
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
        gsap.set(".ab-reveal, .ab-head__eyebrow, .ab-bio p", { opacity: 1, y: 0 });
        return;
      }
      const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
      tl.from(".ab-head__eyebrow", { opacity: 0, y: 12, duration: 0.6 }, 0.1)
        .from(".ab-head__inner", { yPercent: 115, duration: 1.05 }, 0.15)
        .from(".ab-bio p", { opacity: 0, y: 16, duration: 0.8, stagger: 0.12 }, 0.5);

      // Calm scroll-in reveals for the lists + photo canvas.
      gsap.set(".ab-reveal", { opacity: 0, y: 22 });
      ScrollTrigger.batch(".ab-reveal", {
        start: "top 90%",
        onEnter: (els) =>
          gsap.to(els, { opacity: 1, y: 0, duration: 0.75, stagger: 0.07, ease: "power3.out", overwrite: true }),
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

        {/* 04 / 05 — Career + Education */}
        <RoleList data={CAREER} />
        <RoleList data={EDUCATION} />

        {/* 06 — Tech stack */}
        <section className="ab-col ab-block">
          <h2 className="ab-block__title ab-reveal">{TECH_STACK.title}</h2>
          <div className="ab-tech">
            {TECH_STACK.groups.map((g) => (
              <div className="ab-tech__group ab-reveal" key={g.label}>
                <span className="ab-tech__label">{g.label}</span>
                <ul className="ab-tech__items">
                  {g.items.map((it) => (
                    <li className="ab-tech__item" key={it.name}>
                      <span
                        className={`ab-tech__icon${it.icon ? " ab-tech__icon--logo" : ""}`}
                        aria-hidden="true"
                      >
                        {it.icon ? (
                          <img src={`/about/logos/tech/${it.icon}.svg`} alt="" loading="lazy" decoding="async" />
                        ) : (
                          it.name[0]
                        )}
                      </span>
                      <span>{it.name}</span>
                    </li>
                  ))}
                </ul>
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
