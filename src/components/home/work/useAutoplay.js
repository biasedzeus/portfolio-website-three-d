import { useCallback, useEffect, useRef, useState } from "react";
import { useInView } from "react-intersection-observer";

/**
 * Runs `step` every `ms` while the element is on screen, so a demo shows itself.
 * Call `stop` when someone takes over. Never runs under reduced motion.
 */
export default function useAutoplay(step, ms) {
  const [stopped, setStopped] = useState(false);
  const [ref, inView] = useInView({ threshold: 0.3 });
  const latest = useRef(step);

  useEffect(() => {
    latest.current = step;
  });

  useEffect(() => {
    if (!inView || stopped || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = setInterval(() => latest.current(), ms);
    return () => clearInterval(timer);
  }, [inView, stopped, ms]);

  const stop = useCallback(() => setStopped(true), []);
  return { ref, stop, stopped };
}
