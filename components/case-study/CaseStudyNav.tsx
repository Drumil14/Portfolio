"use client";

import { useEffect, useRef, useState } from "react";
import type { Chapter } from "@/lib/work/case-studies/types";
import { smoothScrollTo } from "@/lib/scroll/smoothScrollTo";

/**
 * Minimal sticky chapter navigation + reading progress. Lets a recruiter skim
 * to any chapter and always know where they are, without competing with the
 * content. Active chapter is detected with an IntersectionObserver band near
 * the top of the viewport; progress is the scroll position through the article.
 */

interface CaseStudyNavProps {
  chapters: Chapter[];
  /** id of the scroll container start (article) and end, for progress. */
  articleRef: React.RefObject<HTMLElement | null>;
}

export function CaseStudyNav({ chapters, articleRef }: CaseStudyNavProps) {
  const [activeId, setActiveId] = useState(chapters[0]?.id);
  const [progress, setProgress] = useState(0);
  const [open, setOpen] = useState(false);
  const activeRef = useRef(activeId);

  useEffect(() => {
    const sections = chapters
      .map((c) => document.getElementById(c.id))
      .filter((el): el is HTMLElement => !!el);

    const io = new IntersectionObserver(
      (entries) => {
        // Pick the top-most section currently crossing the detection band.
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) {
          const id = visible[0].target.id;
          if (id !== activeRef.current) {
            activeRef.current = id;
            setActiveId(id);
          }
        }
      },
      { rootMargin: "-20% 0px -70% 0px", threshold: 0 }
    );
    sections.forEach((s) => io.observe(s));

    const onScroll = () => {
      const el = articleRef.current;
      if (!el) return;
      const start = el.offsetTop;
      const total = el.offsetHeight - window.innerHeight;
      const p = total > 0 ? (window.scrollY - start) / total : 0;
      setProgress(Math.min(Math.max(p, 0), 1));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [chapters, articleRef]);

  const go = (id: string) => {
    setOpen(false);
    smoothScrollTo(`#${id}`, { offset: -1 });
  };

  return (
    <nav
      className={`cs-nav${open ? " cs-nav--open" : ""}`}
      aria-label="Case study chapters"
    >
      <button
        type="button"
        className="cs-nav__toggle"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="cs-nav__toggle-index">
          {chapters.find((c) => c.id === activeId)?.index}
        </span>
        <span className="cs-nav__toggle-label">
          {chapters.find((c) => c.id === activeId)?.label}
        </span>
        <span className="cs-nav__toggle-caret" aria-hidden="true" />
      </button>

      <ol className="cs-nav__list">
        {chapters.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              className={`cs-nav__item${activeId === c.id ? " cs-nav__item--active" : ""}`}
              onClick={() => go(c.id)}
              aria-current={activeId === c.id ? "true" : undefined}
            >
              <span className="cs-nav__index">{c.index}</span>
              <span className="cs-nav__label">{c.label}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="cs-nav__progress" aria-hidden="true">
        <span
          className="cs-nav__progress-bar"
          style={{ transform: `scaleY(${progress})` }}
        />
      </div>
    </nav>
  );
}
