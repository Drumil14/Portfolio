"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

interface CursorProps {
  active: boolean;
  hovering: boolean;
}

export function CustomCursor({ active, hovering }: CursorProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!active) {
      document.body.removeAttribute("data-cursor");
      return;
    }
    document.body.setAttribute("data-cursor", "custom");

    const el = ref.current;
    if (!el) return;

    gsap.set(el, { opacity: 0 });
    const xTo = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3" });

    let shown = false;
    const move = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      if (!shown) {
        shown = true;
        gsap.to(el, { opacity: 1, duration: 0.3 });
      }
    };
    const leave = () => gsap.to(el, { opacity: 0, duration: 0.3 });

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerout", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerout", leave);
      document.body.removeAttribute("data-cursor");
    };
  }, [active]);

  if (!active) return null;

  return (
    <div
      ref={ref}
      className={`cursor${hovering ? " cursor--hover" : ""}`}
      aria-hidden="true"
    />
  );
}
