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
  const listeners = useRef(new Set());

  useEffect(() => {
    const emit = () => listeners.current.forEach((fn) => fn());

    if (prefersReducedMotion()) {
      window.addEventListener("scroll", emit, { passive: true });
      return () => window.removeEventListener("scroll", emit);
    }

    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenisRef.current = lenis;
    // Fires inside lenis.raf, i.e. in the same frame the page moves, so
    // scroll-linked visuals never trail the content by a frame.
    const offScroll = lenis.on("scroll", emit);

    let frame = requestAnimationFrame(function loop(time) {
      lenis.raf(time);
      frame = requestAnimationFrame(loop);
    });

    return () => {
      cancelAnimationFrame(frame);
      offScroll?.();
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollTo = useCallback((target, options = {}) => {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    if (el == null && typeof target !== "number") return;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(el ?? target, { duration: 1.4, ...options });
    } else if (typeof target === "number") {
      window.scrollTo({ top: target });
    } else {
      el.scrollIntoView();
    }
  }, []);

  const lock = useCallback((locked) => {
    if (locked) lenisRef.current?.stop();
    else lenisRef.current?.start();
    document.documentElement.style.overflow = locked ? "hidden" : "";
  }, []);

  /** Subscribe to scroll updates synced with the smooth-scroll frame. Returns an unsubscribe. */
  const onScroll = useCallback((fn) => {
    listeners.current.add(fn);
    return () => listeners.current.delete(fn);
  }, []);

  const value = useMemo(() => ({ scrollTo, lock, onScroll }), [scrollTo, lock, onScroll]);

  return <SmoothScrollContext.Provider value={value}>{children}</SmoothScrollContext.Provider>;
}

export function useSmoothScroll() {
  const ctx = useContext(SmoothScrollContext);
  if (!ctx) throw new Error("useSmoothScroll must be used inside <SmoothScrollProvider>");
  return ctx;
}
