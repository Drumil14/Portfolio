"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { GalleryItem, MediaRef } from "@/lib/work/case-studies/types";
import { useMotion } from "@/components/hero/MotionContext";
import { MediaFrame } from "./MediaFrame";
import { GalleryLightbox } from "./GalleryLightbox";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/**
 * Interface & Design System — an editorial product showcase. Each item uses a
 * different composition (full-bleed, split, annotated, detail crops, immersive
 * dark, focused component) so the section reads as a designed sequence rather
 * than a grid of equal thumbnails. Every frame is clickable into the shared
 * lightbox for full-resolution inspection. Images reveal with a restrained
 * clip-path mask + settle on scroll; reduced motion shows them immediately.
 */

export function InterfaceShowcase({ items }: { items: GalleryItem[] }) {
  const { motionEnabled, reducedMotion } = useMotion();
  const animate = motionEnabled && !reducedMotion;
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const frames = gsap.utils.toArray<HTMLElement>(".ishow__reveal");
      if (!animate) {
        gsap.set(frames, { clipPath: "inset(0 0 0% 0)" });
        gsap.set(".ishow__reveal .cs-media__img", { scale: 1 });
        return;
      }
      gsap.set(frames, { clipPath: "inset(0 0 100% 0)" });
      gsap.set(".ishow__reveal .cs-media__img", { scale: 1.06 });
      ScrollTrigger.batch(frames, {
        start: "top 86%",
        onEnter: (els) => {
          gsap.to(els, {
            clipPath: "inset(0 0 0% 0)",
            duration: 0.9,
            ease: "power3.out",
            stagger: 0.08,
            overwrite: true,
          });
          els.forEach((el) => {
            const img = el.querySelector(".cs-media__img");
            if (img) gsap.to(img, { scale: 1, duration: 1.1, ease: "power3.out", overwrite: true });
          });
        },
      });
    },
    { scope: rootRef, dependencies: [animate, items.length] }
  );

  const Frame = ({ idx, media, extraClass, title }: { idx: number; media: MediaRef; extraClass?: string; title: string }) => (
    <button
      type="button"
      className={`ishow__frame ishow__reveal${extraClass ? ` ${extraClass}` : ""}`}
      onClick={() => setOpenIndex(idx)}
      aria-label={`View ${title} full screen`}
    >
      <MediaFrame media={media} className="ishow__media" />
      <span className="ishow__zoom" aria-hidden="true">⤢</span>
    </button>
  );

  const Caption = ({ item, n }: { item: GalleryItem; n: number }) => (
    <figcaption className="ishow__cap cs-reveal">
      <span className="ishow__index">{String(n).padStart(2, "0")}</span>
      <span className="ishow__title">{item.title}</span>
      <span className="ishow__anno">{item.annotation}</span>
    </figcaption>
  );

  return (
    <div className="ishow" ref={rootRef}>
      {items.map((item, i) => {
        const n = i + 1;
        const layout = item.layout ?? "full";

        return (
          <figure className={`ishow__item ishow__item--${layout}`} key={item.id}>
            {(layout === "full" || layout === "dark") && (
              <>
                <Frame idx={i} media={item.media} title={item.title} />
                <Caption item={item} n={n} />
              </>
            )}

            {layout === "split" && (
              <>
                <Frame idx={i} media={item.media} title={item.title} />
                <Caption item={item} n={n} />
              </>
            )}

            {layout === "annotated" && (
              <>
                <Frame idx={i} media={item.media} title={item.title} />
                <div className="ishow__side">
                  <Caption item={item} n={n} />
                  {item.notes && (
                    <ul className="ishow__notes">
                      {item.notes.map((note, k) => (
                        <li key={k} className="cs-reveal">{note}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </>
            )}

            {layout === "details" && (
              <>
                <div className="ishow__details">
                  {item.extras?.map((ex, k) => (
                    <button
                      type="button"
                      key={k}
                      className={`ishow__frame ishow__reveal ishow__detail ishow__detail--${k}`}
                      onClick={() => setOpenIndex(i)}
                      aria-label={`View ${item.title} full screen`}
                    >
                      <MediaFrame media={ex} className="ishow__media" />
                      <span className="ishow__zoom" aria-hidden="true">⤢</span>
                    </button>
                  ))}
                </div>
                <Caption item={item} n={n} />
              </>
            )}

            {layout === "focus" && (
              <>
                {item.extras?.[0] && (
                  <Frame idx={i} media={item.extras[0]} extraClass="ishow__focusframe" title={item.title} />
                )}
                <Caption item={item} n={n} />
              </>
            )}
          </figure>
        );
      })}

      {openIndex !== null && (
        <GalleryLightbox
          items={items}
          index={openIndex}
          onClose={() => setOpenIndex(null)}
          onIndex={setOpenIndex}
          animate={animate}
        />
      )}
    </div>
  );
}
