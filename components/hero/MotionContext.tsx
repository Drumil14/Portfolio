"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

/**
 * Global motion + liquid-glass state. Mounted ONCE in the root layout so the
 * visitor's preference and the single glass instance persist across every route.
 *
 * - `motionEnabled` is persisted to localStorage (survives refresh/navigation)
 *   and defaults to on unless the OS asks to reduce motion.
 * - `glassEnabled` gates the global liquid-glass interaction (off for reduced
 *   motion, touch/coarse-pointer devices, or when motion is toggled off).
 * - `glassRendering` is reported by <GlobalGlass/> once it is actually drawing
 *   (WebGL2 available); sections use it to decide when to hand their display
 *   type over to the glass vs. render it crisply themselves.
 */

const STORAGE_KEY = "dm-motion";

interface MotionState {
  motionEnabled: boolean;
  toggleMotion: () => void;
  reducedMotion: boolean;
  isTouch: boolean;
  ready: boolean;
  glassEnabled: boolean;
  glassRendering: boolean;
  /** Internal: set by <GlobalGlass/>. */
  _setGlassRendering: (v: boolean) => void;
}

const MotionCtx = createContext<MotionState | null>(null);

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isTouch, setIsTouch] = useState(false);
  const [motionEnabled, setMotionEnabled] = useState(true);
  const [ready, setReady] = useState(false);
  const [glassRendering, setGlassRendering] = useState(false);

  useEffect(() => {
    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const touchQuery = window.matchMedia("(pointer: coarse)");

    let stored: string | null = null;
    try {
      stored = localStorage.getItem(STORAGE_KEY);
    } catch {
      /* private mode / disabled storage */
    }

    setReducedMotion(reduceQuery.matches);
    setIsTouch(touchQuery.matches);
    // Persisted choice wins; otherwise default on unless the OS reduces motion.
    setMotionEnabled(stored === null ? !reduceQuery.matches : stored === "on");
    setReady(true);

    const sync = () => {
      setReducedMotion(reduceQuery.matches);
      setIsTouch(touchQuery.matches);
    };
    reduceQuery.addEventListener("change", sync);
    touchQuery.addEventListener("change", sync);
    return () => {
      reduceQuery.removeEventListener("change", sync);
      touchQuery.removeEventListener("change", sync);
    };
  }, []);

  const toggleMotion = useCallback(() => {
    setMotionEnabled((m) => {
      const next = !m;
      try {
        localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const glassEnabled = ready && motionEnabled && !reducedMotion && !isTouch;

  const value = useMemo(
    () => ({
      motionEnabled,
      toggleMotion,
      reducedMotion,
      isTouch,
      ready,
      glassEnabled,
      glassRendering,
      _setGlassRendering: setGlassRendering,
    }),
    [
      motionEnabled,
      toggleMotion,
      reducedMotion,
      isTouch,
      ready,
      glassEnabled,
      glassRendering,
    ]
  );

  return <MotionCtx.Provider value={value}>{children}</MotionCtx.Provider>;
}

export function useMotion() {
  const ctx = useContext(MotionCtx);
  if (!ctx) throw new Error("useMotion must be used within MotionProvider");
  return ctx;
}
