import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from "react";
import Lenis from "lenis";

const SmoothScrollContext = createContext(null);

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Owns the single Lenis instance for the app.
 * Exposes stable helpers so consumers never re-render because of scrolling.
 */
export function SmoothScrollProvider({ children }) {
  const lenisRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;

    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenisRef.current = lenis;

    let frame = requestAnimationFrame(function loop(time) {
      lenis.raf(time);
      frame = requestAnimationFrame(loop);
    });

    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollTo = useCallback((target, options = {}) => {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    if (el == null && typeof target !== "number") return;

    if (lenisRef.current) {
      // The page may have just changed; without this Lenis stops at the old page's height.
      lenisRef.current.resize();
      lenisRef.current.scrollTo(el ?? target, { duration: 1.4, ...options });
    } else if (typeof target === "number") {
      window.scrollTo({ top: target });
    } else {
      el.scrollIntoView();
    }
  }, []);

  const value = useMemo(() => ({ scrollTo }), [scrollTo]);

  return <SmoothScrollContext.Provider value={value}>{children}</SmoothScrollContext.Provider>;
}

export function useSmoothScroll() {
  const ctx = useContext(SmoothScrollContext);
  if (!ctx) throw new Error("useSmoothScroll must be used inside <SmoothScrollProvider>");
  return ctx;
}
