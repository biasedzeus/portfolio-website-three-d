import { useCallback, useEffect, useRef, useState } from "react";
import { useInView } from "react-intersection-observer";

/**
 * Eases a value from `from` to `to` the first time its element scrolls into view.
 * Setting the value yourself (dragging a slider) ends the sweep.
 */
export default function useSweepIn(from, to, duration = 1400) {
  const [value, setValue] = useState(from);
  const [ref, inView] = useInView({ threshold: 0.4, triggerOnce: true });
  const taken = useRef(false);

  useEffect(() => {
    if (!inView || taken.current) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(to);
      return undefined;
    }
    let frame;
    let start;
    const step = (now) => {
      if (taken.current) return;
      start ??= now;
      const t = Math.min(1, (now - start) / duration);
      setValue(from + (to - from) * (1 - (1 - t) ** 3));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [inView, from, to, duration]);

  const take = useCallback((next) => {
    taken.current = true;
    setValue(next);
  }, []);

  return [ref, value, take];
}
