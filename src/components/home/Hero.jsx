import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Reveal from "../ui/Reveal";
import { HERO_FACTS } from "../../data/profile";

const NAME = "BHANU SINGH";

/** Sets the name's font-size so it spans exactly the container width. */
function useFitText(ref) {
  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const fit = () => {
      el.style.fontSize = "100px";
      el.style.width = "max-content";
      const natural = el.getBoundingClientRect().width;
      el.style.width = "";
      const available = el.parentElement.clientWidth;
      el.style.fontSize = `${(100 * available) / natural}px`;
    };

    let cancelled = false;
    document.fonts.ready.then(() => {
      if (cancelled) return;
      fit();
      requestAnimationFrame(() => setReady(true));
    });

    const observer = new ResizeObserver(fit);
    observer.observe(el.parentElement);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [ref]);

  return ready;
}

/**
 * Letters thin out near the pointer and return to full weight further away.
 * Writes styles directly (rAF-throttled) so pointer movement never re-renders.
 */
function useWeightFollowsPointer(ref, enabled) {
  useEffect(() => {
    const el = ref.current;
    const canHover = window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches;
    if (!el || !enabled || !canHover) return undefined;

    const letters = [...el.querySelectorAll(".name-ch")];
    // Let the intro stagger finish before weight changes take over.
    const settle = setTimeout(() => letters.forEach((l) => (l.style.transitionDelay = "0ms")), 1400);

    // Letter centres are measured once (and on resize), never inside the pointer
    // loop: reading layout after writing weights would force a reflow per letter.
    let centres = [];
    let box = null;
    let scrollAtMeasure = 0;
    const measure = () => {
      const prev = letters.map((l) => l.style.fontWeight);
      letters.forEach((l) => (l.style.fontWeight = ""));
      box = el.getBoundingClientRect();
      centres = letters.map((l) => {
        const r = l.getBoundingClientRect();
        return r.left + r.width / 2;
      });
      letters.forEach((l, i) => (l.style.fontWeight = prev[i]));
      scrollAtMeasure = window.scrollY;
    };
    measure();

    let frame = 0;
    let pointer = null;
    let wasNear = false;
    const weights = letters.map(() => "");

    const apply = () => {
      frame = 0;
      const top = box.top - (window.scrollY - scrollAtMeasure);
      const near = pointer.y > top - 260 && pointer.y < top + box.height + 120;
      if (!near && !wasNear) return;
      wasNear = near;
      letters.forEach((l, i) => {
        // Quantised to steps of 50 so tiny pointer moves don't restyle the text.
        const distance = Math.min(1, (Math.abs(pointer.x - centres[i]) / box.width) * 3.2);
        const next = near ? String(Math.round((200 + distance * 700) / 50) * 50) : "";
        if (next !== weights[i]) {
          weights[i] = next;
          l.style.fontWeight = next;
        }
      });
    };

    const onMove = (e) => {
      pointer = { x: e.clientX, y: e.clientY };
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onResize = () => measure();

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      clearTimeout(settle);
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
    };
  }, [ref, enabled]);
}

export default function Hero() {
  const nameRef = useRef(null);
  const ready = useFitText(nameRef);
  useWeightFollowsPointer(nameRef, ready);

  return (
    <header
      id="top"
      className={`wrap flex min-h-[100svh] flex-col justify-end pb-[clamp(32px,6vh,64px)] pt-36 ${ready ? "is-ready" : ""}`}
    >
      <div>
        <h1
          ref={nameRef}
          aria-label="Bhanu Singh"
          className="type-cond flex justify-between whitespace-nowrap font-black leading-[0.8] [font-variation-settings:'wdth'_62]"
        >
          {[...NAME].map((ch, i) =>
            ch === " " ? (
              <span key={i} aria-hidden="true" className="inline-block w-[0.18em]" />
            ) : (
              <span key={i} aria-hidden="true" className="name-ch" style={{ transitionDelay: `${120 + i * 55}ms` }}>
                {ch}
              </span>
            )
          )}
        </h1>
      </div>

      <div
        data-thread-start
        className={`my-[clamp(28px,5vh,56px)] h-px origin-left bg-line transition-transform delay-300 duration-[1600ms] ease-out-soft ${
          ready ? "scale-x-100" : "scale-x-0"
        }`}
      />

      <div className="grid grid-cols-12 gap-x-[clamp(16px,2vw,32px)] gap-y-8">
        <Reveal className="col-span-12 lg:col-span-3">
          <p className="mb-1 text-[15px] font-medium">Senior Full Stack Engineer</p>
          <p className="label">Web apps, AI products and the backends behind them</p>
        </Reveal>

        <Reveal
          as="p"
          delay={80}
          className="col-span-12 type-display text-[clamp(22px,2.1vw,32px)] leading-[1.18] md:col-span-8 lg:col-span-6"
        >
          I build full stack products end to end: Next.js apps with their APIs, databases, payments and AI features. Most
          recently I led the frontend team at VFX AI.
        </Reveal>

        <Reveal as="dl" delay={160} className="col-span-12 text-sm md:col-span-4 lg:col-span-3">
          {HERO_FACTS.map((fact) => (
            <div key={fact.label} className="flex justify-between gap-3 border-b border-line py-[7px] first:pt-0">
              <dt className="text-mute">{fact.label}</dt>
              <dd className="flex items-center gap-2">
                {fact.available && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#4E9A63]" />}
                {fact.value}
              </dd>
            </div>
          ))}
        </Reveal>
      </div>
    </header>
  );
}
