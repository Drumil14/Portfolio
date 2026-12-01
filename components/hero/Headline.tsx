"use client";

import { useEffect, useRef } from "react";
import { HeadlineController } from "./HeadlineController";
import { ANCHOR_WORD, ROLE_WORDS } from "./heroContent";
import { useMotion } from "./MotionContext";

interface HeadlineProps {
  /** Root element, measured by the WebGL layer to rasterise the type. */
  containerRef: React.RefObject<HTMLElement | null>;
  /** Shared handle so the canvas can read the controller's change `version`. */
  apiRef: React.RefObject<HeadlineController | null>;
}

export function Headline({ containerRef, apiRef }: HeadlineProps) {
  const { motionEnabled, reducedMotion, ready } = useMotion();
  const firstRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!firstRef.current) return;
    const controller = new HeadlineController(firstRef.current);
    apiRef.current = controller;
    return () => {
      controller.destroy();
      apiRef.current = null;
    };
  }, [apiRef]);

  useEffect(() => {
    if (!ready) return;
    apiRef.current?.setMotion(motionEnabled && !reducedMotion);
  }, [motionEnabled, reducedMotion, ready, apiRef]);

  return (
    <h1
      className="hero__headline"
      ref={containerRef as React.RefObject<HTMLHeadingElement | null>}
    >
      <span className="sr-only">
        Drumil Mistry — {ROLE_WORDS.join(", ")} {ANCHOR_WORD}
      </span>
      <span
        className="hero__hl-first reveal"
        ref={firstRef}
        aria-hidden="true"
      />
      <span className="hero__hl-anchor reveal" aria-hidden="true">
        {ANCHOR_WORD}
      </span>
    </h1>
  );
}
