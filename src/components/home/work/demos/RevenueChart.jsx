import { useState } from "react";
import { useInView } from "react-intersection-observer";
import Choices from "../Choices";

const WIDTH = 760;
const HEIGHT = 270;
const SPANS = [
  { value: "7", label: "7 days", points: 7, seed: 3 },
  { value: "30", label: "30 days", points: 30, seed: 8 },
  { value: "90", label: "90 days", points: 45, seed: 17 },
];

/** A made-up but repeatable revenue curve. */
function curve({ points, seed }, { base, growth }) {
  return Array.from({ length: points }, (_, i) => {
    const u = i / (points - 1);
    const wobble = 34 * Math.sin(u * 9 + seed) + 24 * Math.sin(u * 23 + seed * 2.3) + 12 * Math.sin(u * 51 + seed);
    return `${i ? "L" : "M"}${(u * WIDTH).toFixed(1)} ${(base - u * growth - wobble).toFixed(1)}`;
  }).join("");
}

/** Kestrel: revenue against the period before, on sample data. */
export default function RevenueChart() {
  const [value, setValue] = useState("30");
  const [ref, inView] = useInView({ threshold: 0.4, triggerOnce: true });
  const span = SPANS.find((s) => s.value === value);
  const now = curve(span, { base: 215, growth: 135 });
  const before = curve({ ...span, seed: span.seed + 2.1 }, { base: 185, growth: 60 });
  return (
    <div ref={ref}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Choices label="Period" options={SPANS} value={value} onChange={setValue} />
        <span className="text-[var(--tile-ink-2)]">Sample data</span>
      </div>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={`Sample revenue over ${span.label}, compared with the period before`}
        className="mt-5 block h-[270px] w-full"
      >
        <g key={value} className={inView ? "chart-draw" : "opacity-0"}>
          <path d={`${now}L${WIDTH} ${HEIGHT}L0 ${HEIGHT}Z`} fill="var(--tile-accent)" fillOpacity=".2" />
          <path d={before} fill="none" stroke="var(--tile-ink-2)" strokeWidth="2" strokeDasharray="5 6" vectorEffect="non-scaling-stroke" />
          <path d={now} fill="none" stroke="var(--tile-accent)" strokeWidth="3" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>
      <p className="mt-4 text-[var(--tile-ink-2)]">Revenue. The dashed line is the period before.</p>
    </div>
  );
}
