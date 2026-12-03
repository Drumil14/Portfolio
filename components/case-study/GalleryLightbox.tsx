"use client";

import { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import type { GalleryItem } from "@/lib/work/case-studies/types";

/**
 * Full-screen lightbox for the design gallery. Rendered through a portal to
 * <body> so it is never clipped by the gallery's pinned / horizontally
 * translated track. Opens and closes with a GSAP fade + scale; navigable with
 * the arrow keys or on-screen controls; Esc or a backdrop click closes it.
 * Images are shown `object-fit: contain`, so aspect ratio and full resolution
 * are preserved. Honors reduced motion by skipping the tweens.
 */

interface Props {
  items: GalleryItem[];
  index: number;
  onClose: () => void;
  onIndex: (i: number) => void;
  animate?: boolean;
}

export function GalleryLightbox({ items, index, onClose, onIndex, animate = true }: Props) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const figureRef = useRef<HTMLElement>(null);
  const firstRender = useRef(true);
  const item = items[index];

  const requestClose = useCallback(() => {
    if (!animate) {
      onClose();
      return;
    }
    gsap
      .timeline({ onComplete: onClose })
      .to(figureRef.current, { opacity: 0, scale: 0.96, y: 6, duration: 0.28, ease: "power2.in" }, 0)
      .to(backdropRef.current, { opacity: 0, duration: 0.28, ease: "power2.in" }, 0);
  }, [animate, onClose]);

  const go = useCallback(
    (dir: number) => {
      const n = items.length;
      onIndex((index + dir + n) % n);
    },
    [index, items.length, onIndex]
  );

  // Entrance tween (mount only).
  useEffect(() => {
    if (!animate) return;
    gsap.set(backdropRef.current, { opacity: 0 });
    gsap.set(figureRef.current, { opacity: 0, scale: 0.94, y: 10 });
    const tl = gsap
      .timeline()
      .to(backdropRef.current, { opacity: 1, duration: 0.35, ease: "power2.out" }, 0)
      .to(figureRef.current, { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: "power3.out" }, 0.05);
    return () => {
      tl.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cross-fade the figure when the index changes.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (!animate) return;
    gsap.fromTo(
      figureRef.current,
      { opacity: 0, y: 6 },
      { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" }
    );
  }, [index, animate]);

  // Keyboard controls + scroll lock while open.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") requestClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [requestClose, go]);

  if (!item || item.media.kind !== "image" || !item.media.src) return null;

  return createPortal(
    <div className="cs-lb" role="dialog" aria-modal="true" aria-label={`${item.title} — enlarged`}>
      <div className="cs-lb__backdrop" ref={backdropRef} onClick={requestClose} aria-hidden="true" />

      <button className="cs-lb__close" type="button" onClick={requestClose} aria-label="Close">
        <span aria-hidden="true">×</span>
      </button>

      {items.length > 1 && (
        <button
          className="cs-lb__nav cs-lb__nav--prev"
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous image"
        >
          <span aria-hidden="true">‹</span>
        </button>
      )}

      <figure className="cs-lb__figure" ref={figureRef}>
        <img
          className="cs-lb__img"
          src={item.media.src}
          alt={item.media.alt ?? item.title}
          decoding="async"
        />
        <figcaption className="cs-lb__cap">
          <span className="cs-lb__count">
            {String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
          </span>
          <span className="cs-lb__title">{item.title}</span>
          <span className="cs-lb__anno">{item.annotation}</span>
        </figcaption>
      </figure>

      {items.length > 1 && (
        <button
          className="cs-lb__nav cs-lb__nav--next"
          type="button"
          onClick={() => go(1)}
          aria-label="Next image"
        >
          <span aria-hidden="true">›</span>
        </button>
      )}
    </div>,
    document.body
  );
}
