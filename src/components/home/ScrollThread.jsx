import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useSmoothScroll } from "../../lib/smoothScroll";

const HEAD_AT = 0.62; // the drawn tip follows this fraction of the viewport height
const NODE_GAP = 18; // px between a node and the text it marks
const MIN_SCROLL_SPAN = 90; // scroll px given to segments that run sideways (e.g. the stats row)
const SAMPLES_PER_SEGMENT = 28;
const NARROW = 768; // below this, grids wrap, so the thread only follows the left edge

/** Position of `el` inside `container`, ignoring CSS transforms (reveal animations). */
function offsetWithin(el, container) {
  let x = 0;
  let y = 0;
  let node = el;
  while (node && node !== container) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

const f = (n) => n.toFixed(1);
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/**
 * Smooth curve through every waypoint (Catmull-Rom converted to cubic Béziers),
 * sampled so scroll position maps to an exact point without DOM measuring.
 * `prefix[k]` is the path data for segments 0..k-1, so a frame only appends
 * one partial curve instead of rebuilding the whole line.
 */
function buildThread(points) {
  const samples = [[...points[0], 0]];
  const waypointLength = [0];
  const curves = [];
  const prefix = [`M${f(points[0][0])} ${f(points[0][1])}`];
  let length = 0;

  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] || points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    curves.push([p1, c1, c2, p2]);
    prefix.push(`${prefix[i]} C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`);

    for (let s = 1; s <= SAMPLES_PER_SEGMENT; s += 1) {
      const t = s / SAMPLES_PER_SEGMENT;
      const mt = 1 - t;
      const x = mt ** 3 * p1[0] + 3 * mt ** 2 * t * c1[0] + 3 * mt * t ** 2 * c2[0] + t ** 3 * p2[0];
      const y = mt ** 3 * p1[1] + 3 * mt ** 2 * t * c1[1] + 3 * mt * t ** 2 * c2[1] + t ** 3 * p2[1];
      const [px, py] = samples[samples.length - 1];
      length += Math.hypot(x - px, y - py);
      samples.push([x, y, length]);
    }
    waypointLength.push(length);
  }
  return { d: prefix[prefix.length - 1], curves, prefix, samples, waypointLength, total: length };
}

/** Curve parameter (0..1) at which segment `k` reaches `len` along the whole thread. */
function paramAt(samples, k, len) {
  const base = k * SAMPLES_PER_SEGMENT;
  let s = 1;
  while (s < SAMPLES_PER_SEGMENT && samples[base + s][2] < len) s += 1;
  const a = samples[base + s - 1][2];
  const b = samples[base + s][2];
  const frac = b > a ? Math.min(1, Math.max(0, (len - a) / (b - a))) : 1;
  return (s - 1 + frac) / SAMPLES_PER_SEGMENT;
}

/** First part of a cubic Bézier split at `t` (de Casteljau), as path data. */
function partialCurve([p0, p1, p2, p3], t) {
  const a = lerp(p0, p1, t);
  const b = lerp(p1, p2, t);
  const c = lerp(p2, p3, t);
  const ab = lerp(a, b, t);
  const bc = lerp(b, c, t);
  const end = lerp(ab, bc, t);
  return { d: ` C${f(a[0])} ${f(a[1])} ${f(ab[0])} ${f(ab[1])} ${f(end[0])} ${f(end[1])}`, end };
}

/**
 * An accent thread that connects the page's story as you scroll: it starts under
 * the name, runs down through each project, zigzags across the engineering grid,
 * underlines the numbers and ends at the contact section. Every `[data-thread]`
 * element is a stop; when the line reaches it the stop lights up and the element
 * gets `is-reached` (labels turn accent colour).
 *
 * Markup contract inside `containerRef`: one `[data-thread-start]`, one
 * `[data-thread-end]`, any number of `[data-thread]` stops in reading order.
 */
export default function ScrollThread({ containerRef }) {
  const reduce = useReducedMotion();
  const [geo, setGeo] = useState(null);
  const headRef = useRef(null);
  const lineRef = useRef(null);
  const nodeRefs = useRef([]);
  const { onScroll } = useSmoothScroll();

  const measure = useCallback(() => {
    const container = containerRef.current;
    const start = container?.querySelector("[data-thread-start]");
    const end = container?.querySelector("[data-thread-end]");
    if (!start || !end) return;

    const startPos = offsetWithin(start, container);
    const endPos = offsetWithin(end, container);
    const first = [Math.max(6, startPos.x - NODE_GAP), startPos.y];
    const all = [...container.querySelectorAll("[data-thread]")].map((el) => {
      const p = offsetWithin(el, container);
      return { el, x: Math.max(6, p.x - NODE_GAP), y: p.y + Math.min(p.h / 2, 48) };
    });

    // On narrow screens multi-column rows wrap (e.g. the 2x2 stats), and routing
    // through them makes the line loop over the numbers. Keep the route on the
    // left edge there; off-route stops still light up when scrolled past.
    const narrow = container.offsetWidth < NARROW;
    const onRoute = (s) => !narrow || s.x <= first[0] + 4;
    const stops = all.filter(onRoute);
    const extras = all.filter((s) => !onRoute(s));

    const points = [first, ...stops.map((s) => [s.x, s.y]), [first[0], endPos.y]];
    const thread = buildThread(points);

    // Scroll positions at which each waypoint is reached. Sideways segments get
    // a minimum span so they draw over a short scroll instead of jumping.
    const keys = [points[0][1]];
    for (let i = 1; i < points.length; i += 1) keys.push(Math.max(points[i][1], keys[i - 1] + MIN_SCROLL_SPAN));

    setGeo({
      width: container.offsetWidth,
      height: container.offsetHeight,
      pageTop: container.getBoundingClientRect().top + window.scrollY,
      thread,
      keys,
      stops,
      extras,
    });
  }, [containerRef]);

  // Passive effect on purpose: the parent <main> ref is attached after child layout effects.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    document.fonts.ready.then(measure);
    return () => observer.disconnect();
  }, [containerRef, measure]);

  useEffect(() => {
    if (!geo) return undefined;
    const { thread, keys, stops, extras, pageTop } = geo;

    if (reduce) {
      [...stops, ...extras].forEach((s) => s.el.classList.add("is-reached"));
      return undefined;
    }
    const extraState = extras.map(() => false);

    let lastTip = NaN;
    let lastReached = -1;

    // The drawn line is real geometry, not a dashed stroke: completed segments
    // plus the exact part of the current one. Dashes on many small paths left
    // round-cap dots behind when a fast scroll crossed several segments at once.
    const update = () => {
      const tip = Math.round(window.scrollY + window.innerHeight * HEAD_AT - pageTop);
      if (tip === lastTip) return;
      lastTip = tip;

      const line = lineRef.current;
      const head = headRef.current;
      if (tip <= keys[0]) {
        line.setAttribute("d", "");
        head.style.opacity = "0";
      } else if (tip >= keys[keys.length - 1]) {
        line.setAttribute("d", thread.d);
        head.style.opacity = "0";
      } else {
        let k = 0;
        while (tip > keys[k + 1]) k += 1;
        const t = (tip - keys[k]) / (keys[k + 1] - keys[k]);
        const len = thread.waypointLength[k] + t * (thread.waypointLength[k + 1] - thread.waypointLength[k]);
        const { d, end } = partialCurve(thread.curves[k], paramAt(thread.samples, k, len));
        line.setAttribute("d", thread.prefix[k] + d);
        head.setAttribute("transform", `translate(${f(end[0])} ${f(end[1])})`);
        head.style.opacity = "1";
      }

      // Stops only change when the tip crosses one, so skip the DOM otherwise.
      let reached = -1;
      while (reached + 1 < stops.length && tip >= keys[reached + 2]) reached += 1;
      if (reached !== lastReached) {
        stops.forEach((s, k) => {
          const on = k <= reached;
          nodeRefs.current[k]?.classList.toggle("is-on", on);
          s.el.classList.toggle("is-reached", on);
        });
        lastReached = reached;
      }
      extras.forEach((s, k) => {
        const on = tip >= s.y;
        if (on !== extraState[k]) {
          extraState[k] = on;
          s.el.classList.toggle("is-reached", on);
        }
      });
    };
    update();
    const off = onScroll(update);
    return off;
  }, [geo, reduce, onScroll]);

  if (!geo) return null;

  return (
    <svg
      aria-hidden="true"
      width={geo.width}
      height={geo.height}
      className="scroll-thread pointer-events-none absolute left-0 top-0 -z-10"
    >
      {/* Faint track shows where the thread is heading */}
      <path d={geo.thread.d} className="thread-track" />
      <path ref={lineRef} d={reduce ? geo.thread.d : ""} className="thread-line" />

      {geo.stops.map((s, i) => (
        <circle
          key={`${s.x}-${s.y}`}
          ref={(el) => (nodeRefs.current[i] = el)}
          cx={s.x}
          cy={s.y}
          r="3.5"
          className={`thread-node ${reduce ? "is-on" : ""}`}
        />
      ))}

      {!reduce && (
        <g ref={headRef} className="thread-head" style={{ opacity: 0 }}>
          <circle r="10" />
          <circle r="3" />
        </g>
      )}
    </svg>
  );
}
