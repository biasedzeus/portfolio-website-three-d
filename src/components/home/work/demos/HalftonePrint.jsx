import peak from "../../../../assets/work/peak.webp";
import useSweepIn from "../useSweepIn";

/** Halftone: the film's mountain as a dot print. Contrast turns photo plus dots into ink. */
export default function HalftonePrint() {
  const [ref, size, setSize] = useSweepIn(22, 7);
  const dots = Math.round(size * 2) / 2;
  return (
    <div ref={ref}>
      <div role="img" aria-label="The mountain printed in halftone dots" className="halftone relative h-[330px] overflow-hidden">
        <div className="halftone-photo absolute inset-0" style={{ backgroundImage: `url(${peak})` }} />
        <div className="halftone-dots absolute inset-0" style={{ backgroundSize: `${dots}px ${dots}px` }} />
      </div>
      <label className="mt-2 flex items-center gap-4 text-[17px] font-semibold">
        Dot size
        <input
          type="range"
          min="4"
          max="22"
          step="0.5"
          value={dots}
          onChange={(event) => setSize(Number(event.target.value))}
          className="h-11 min-w-0 flex-1 [color-scheme:light] accent-[var(--tile-ink)]"
        />
      </label>
    </div>
  );
}
