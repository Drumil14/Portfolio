"use client";

import { useRef, useState, useEffect } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { GalleryItem } from "@/lib/work/case-studies/types";
import { useMotion } from "@/components/hero/MotionContext";
import { MediaFrame } from "./MediaFrame";
import { GalleryLightbox } from "./GalleryLightbox";

/**
 * Editorial design-exploration gallery. On desktop with motion, the section
 * pins briefly and the frames move horizontally with scroll; under reduced
 * motion / mobile it becomes a calm vertical sequence. Each frame carries a
 * concise annotation explaining the decision it represents.
 */

export function DesignGallery({ items }: { items: GalleryItem[] }) {
  const { motionEnabled, reducedMotion } = useMotion();
  const [wide, setWide] = useState(false);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (pointer: fine)");
    const sync = () => setWide(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const horizontal = wide && motionEnabled && !reducedMotion;

  useGSAP(
    () => {
      if (!horizontal || !trackRef.current || !sectionRef.current) return;
      const track = trackRef.current;
      const amount = () => Math.max(0, track.scrollWidth - window.innerWidth);
      const tween = gsap.to(track, {
        x: () => -amount(),
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: () => `+=${amount()}`,
          scrub: 0.5,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    },
    { scope: sectionRef, dependencies: [horizontal, items.length] }
  );

  return (
    <div
      className={`cs-gallery${horizontal ? " cs-gallery--pin" : ""}`}
      ref={sectionRef}
    >
      <div className="cs-gallery__track" ref={trackRef}>
        {items.map((item, i) => (
          <figure className="cs-gallery__item" key={item.id}>
            <span className="cs-gallery__num">
              {String(i + 1).padStart(2, "0")}
            </span>
            <button
              type="button"
              className="cs-gallery__open"
              onClick={() => setOpenIndex(i)}
              aria-label={`View ${item.title} full screen`}
            >
              <MediaFrame media={item.media} className="cs-gallery__media" />
              <span className="cs-gallery__zoom" aria-hidden="true">⤢</span>
            </button>
            <figcaption className="cs-gallery__cap">
              <span className="cs-gallery__title">{item.title}</span>
              <span className="cs-gallery__anno">{item.annotation}</span>
            </figcaption>
          </figure>
        ))}
      </div>

      {openIndex !== null && (
        <GalleryLightbox
          items={items}
          index={openIndex}
          onClose={() => setOpenIndex(null)}
          onIndex={setOpenIndex}
          animate={motionEnabled && !reducedMotion}
        />
      )}
    </div>
  );
}

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}
