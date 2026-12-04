"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { PHOTOS, type PhotoItem } from "@/lib/about/photos";
import { useMotion } from "@/components/hero/MotionContext";

/**
 * The signature About interaction: a playful, overlapping collection of
 * personal photographs on a landscape canvas. Cursor-driven parallax (each
 * photo moves by its depth), a gentle spring lift on hover that raises the
 * photo above its neighbours, and click-to-expand that eases a photo to the
 * centre and straightens it — with a smooth return. Honours the global MOTION
 * toggle and reduced-motion: parallax and hover settle to a calm static
 * composition, expand still works but near-instant.
 *
 * Layering per photo keeps the transforms from fighting:
 *   .ab-ph (centre position) › __parallax (x/y) › __lift (x/y + scale) ›
 *   button.__card (rotation + hit area).
 */

export function PhotoCollection() {
  const { motionEnabled, reducedMotion } = useMotion();
  const animate = motionEnabled && !reducedMotion;
  const canvasRef = useRef<HTMLDivElement>(null);
  const outer = useRef<Record<string, HTMLElement | null>>({});
  const parallax = useRef<Record<string, HTMLElement | null>>({});
  const lift = useRef<Record<string, HTMLElement | null>>({});
  const card = useRef<Record<string, HTMLElement | null>>({});
  const quick = useRef<Record<string, { x: (v: number) => void; y: (v: number) => void }>>({});
  const [expanded, setExpanded] = useState<string | null>(null);
  const expandedRef = useRef<string | null>(null);

  useGSAP(
    () => {
      // Rest rotations + parallax quick-setters.
      quick.current = {};
      PHOTOS.forEach((p) => {
        if (card.current[p.id]) gsap.set(card.current[p.id], { rotation: p.rot });
        const el = parallax.current[p.id];
        if (el) {
          quick.current[p.id] = {
            x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3.out" }),
            y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3.out" }),
          };
        }
      });

      if (!animate) return;
      const canvas = canvasRef.current;
      if (!canvas) return;

      const onMove = (e: PointerEvent) => {
        if (expandedRef.current) return;
        const c = canvas.getBoundingClientRect();
        const nx = ((e.clientX - c.left) / c.width - 0.5) * 2;
        const ny = ((e.clientY - c.top) / c.height - 0.5) * 2;
        PHOTOS.forEach((p) => {
          const q = quick.current[p.id];
          if (!q) return;
          q.x(nx * p.depth * 13);
          q.y(ny * p.depth * 13);
        });
      };
      const settle = () => {
        if (expandedRef.current) return;
        PHOTOS.forEach((p) => {
          const q = quick.current[p.id];
          q?.x(0);
          q?.y(0);
        });
      };
      window.addEventListener("pointermove", onMove);
      canvas.addEventListener("pointerleave", settle);
      return () => {
        window.removeEventListener("pointermove", onMove);
        canvas.removeEventListener("pointerleave", settle);
      };
    },
    { scope: canvasRef, dependencies: [animate] }
  );

  const hover = (p: PhotoItem, on: boolean) => {
    if (!animate || expandedRef.current) return;
    const l = lift.current[p.id];
    const o = outer.current[p.id];
    if (!l) return;
    if (on && o) o.style.zIndex = "40";
    gsap.to(l, {
      scale: on ? 1.06 : 1,
      y: on ? -12 : 0,
      duration: on ? 0.5 : 0.6,
      ease: on ? "back.out(1.7)" : "power3.out",
      onComplete: () => {
        if (!on && o) o.style.zIndex = "";
      },
    });
  };

  const toggle = (p: PhotoItem) => {
    if (!p.expandable) return;
    const o = outer.current[p.id];
    const l = lift.current[p.id];
    const cd = card.current[p.id];
    const pl = parallax.current[p.id];
    const canvas = canvasRef.current;
    if (!o || !l || !cd || !canvas) return;
    const dur = animate ? 0.6 : 0.14;

    if (expandedRef.current === p.id) {
      expandedRef.current = null;
      setExpanded(null);
      gsap.to(cd, { rotation: p.rot, duration: dur, ease: "power3.out" });
      gsap.to(l, {
        x: 0,
        y: 0,
        scale: 1,
        duration: dur,
        ease: "power3.out",
        onComplete: () => {
          o.style.zIndex = "";
        },
      });
      return;
    }

    expandedRef.current = p.id;
    setExpanded(p.id);
    // Reset this photo's parallax/lift so measurement is from its base.
    if (pl) gsap.set(pl, { x: 0, y: 0 });
    gsap.set(l, { x: 0, y: 0, scale: 1 });
    const c = canvas.getBoundingClientRect();
    const r = o.getBoundingClientRect();
    const dx = c.left + c.width / 2 - (r.left + r.width / 2);
    const dy = c.top + c.height / 2 - (r.top + r.height / 2);
    const fit = Math.min((c.width * 0.72) / cd.offsetWidth, (c.height * 0.84) / cd.offsetHeight);
    const scale = Math.max(1, Math.min(fit, 2.7));
    o.style.zIndex = "60";
    gsap.to(cd, { rotation: 0, duration: dur, ease: "power3.out" });
    gsap.to(l, { x: dx, y: dy, scale, duration: dur, ease: "power3.out" });
  };

  const onCanvasClick = (e: React.MouseEvent) => {
    // Click on empty canvas collapses the expanded photo.
    if (expandedRef.current && e.target === canvasRef.current) {
      const p = PHOTOS.find((x) => x.id === expandedRef.current);
      if (p) toggle(p);
    }
  };

  return (
    <div
      className={`ab-canvas${expanded ? " ab-canvas--expanded" : ""}`}
      ref={canvasRef}
      onClick={onCanvasClick}
    >
      {PHOTOS.map((p) => (
        <div
          key={p.id}
          className={`ab-ph ab-ph--${p.kind}${expanded === p.id ? " ab-ph--open" : ""}`}
          style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${p.w}%`, aspectRatio: String(p.ar), zIndex: p.z }}
          ref={(el) => { outer.current[p.id] = el; }}
        >
          <div className="ab-ph__parallax" ref={(el) => { parallax.current[p.id] = el; }}>
            <div className="ab-ph__lift" ref={(el) => { lift.current[p.id] = el; }}>
              <button
                type="button"
                className="ab-ph__card"
                ref={(el) => { card.current[p.id] = el; }}
                onMouseEnter={() => hover(p, true)}
                onMouseLeave={() => hover(p, false)}
                onClick={() => toggle(p)}
                aria-label={p.kind === "sticker" ? "Sticker" : `${p.label}${p.expandable ? " — expand" : ""}`}
                tabIndex={p.kind === "sticker" ? -1 : 0}
              >
                {p.kind === "sticker" ? (
                  <span className={`ab-sticker${p.dark ? " ab-sticker--dark" : ""}`}>{p.glyph}</span>
                ) : p.media ? (
                  <span className="ab-ph__fill" aria-hidden="true">
                    <img
                      className="ab-ph__img"
                      src={p.media.src}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                    />
                  </span>
                ) : (
                  <span className="ab-ph__fill" aria-hidden="true">
                    <span className="ab-ph__label">{p.label}</span>
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      ))}
      <p className="ab-canvas__hint" aria-hidden="true">A few memories — hover, or click to expand</p>
    </div>
  );
}
