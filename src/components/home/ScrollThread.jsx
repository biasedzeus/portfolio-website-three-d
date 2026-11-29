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

/**
 * Smooth curve through every waypoint (Catmull-Rom converted to cubic Béziers),
 * sampled so scroll position can map to an exact point without DOM measuring.
 */
function buildThread(points) {
  const samples = [points[0]];
  const waypointLength = [0];
  const segments = [];
  let length = 0;

  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] || points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    segments.push(
      `M${p1[0]} ${p1[1]} C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`
    );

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
  samples[0] = [...points[0], 0];
  return { d: segments.join(" "), segments, samples, waypointLength, total: length };
}

/** Binary search the sampled curve for the point at a given length. */
function pointAt(samples, len) {
  let lo = 0;
  let hi = samples.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (samples[mid][2] < len) lo = mid + 1;
    else hi = mid;
  }
  return samples[lo];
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
  const nodeRefs = useRef([]);
  const segmentRefs = useRef([]);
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

    const lastSegment = keys.length - 2;
    let lastTip = NaN;
    let lastActive = -2;
    let lastReached = -1;

    // Each segment is its own small path, so a scroll frame repaints only the
    // segment being drawn instead of one page-tall path.
    // Fully drawn / hidden segments use visibility, not a dash offset of 0 or 1:
    // at those boundaries rounding can leak a round-cap dot that flickers.
    const setSegment = (k, visible) => {
      const el = segmentRefs.current[k];
      if (!el) return;
      if (visible <= 0) {
        el.style.visibility = "hidden";
      } else {
        el.style.visibility = "visible";
        el.style.strokeDashoffset = visible >= 1 ? "0" : (1 - visible).toFixed(4);
      }
    };

    const update = () => {
      const tip = Math.round(window.scrollY + window.innerHeight * HEAD_AT - pageTop);
      if (tip === lastTip) return;
      lastTip = tip;

      // Which segment is the tip in, and how far along it?
      let active = -1;
      let t = 0;
      if (tip >= keys[keys.length - 1]) active = lastSegment + 1;
      else if (tip > keys[0]) {
        active = 0;
        while (tip > keys[active + 1]) active += 1;
        t = (tip - keys[active]) / (keys[active + 1] - keys[active]);
      }

      if (active !== lastActive) {
        for (let k = 0; k <= lastSegment; k += 1) setSegment(k, k < active ? 1 : 0);
        lastActive = active;
      }
      if (active >= 0 && active <= lastSegment) setSegment(active, t);

      const len =
        active > lastSegment
          ? thread.total
          : active < 0
            ? 0
            : thread.waypointLength[active] + t * (thread.waypointLength[active + 1] - thread.waypointLength[active]);
      const [x, y] = pointAt(thread.samples, len);
      const head = headRef.current;
      head.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      head.style.opacity = len > 0 && len < thread.total ? "1" : "0";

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
      {geo.thread.segments.map((d, k) => (
        <path
          key={d}
          ref={(el) => (segmentRefs.current[k] = el)}
          d={d}
          pathLength="1"
          className="thread-line"
          style={{ strokeDasharray: "1 2", strokeDashoffset: 0, visibility: reduce ? "visible" : "hidden" }}
        />
      ))}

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
