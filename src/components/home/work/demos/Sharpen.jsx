import peakLow from "../../../../assets/work/peak-low.png";
import peak from "../../../../assets/work/peak.webp";
import useSweepIn from "../useSweepIn";

/** Upframe: the same frame before and after, split by a slider. */
export default function Sharpen() {
  const [ref, cut, setCut] = useSweepIn(100, 50, 1800);
  return (
    <div ref={ref} className="absolute inset-0">
      <img src={peak} width="1714" height="1071" alt="The mountain, sharp on the right and blocky on the left" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-[50%_22%]" />
      <img
        src={peakLow}
        width="80"
        height="50"
        alt=""
        className="absolute inset-0 h-full w-full object-cover object-[50%_22%] [image-rendering:pixelated]"
        style={{ clipPath: `inset(0 ${100 - cut}% 0 0)` }}
      />
      <div aria-hidden="true" className="absolute inset-y-0 -ml-px w-[3px] bg-accent" style={{ left: `${cut}%` }} />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-paper via-paper/80 to-transparent" />
      <input
        type="range"
        min="0"
        max="100"
        step="0.5"
        value={cut}
        onChange={(event) => setCut(Number(event.target.value))}
        aria-label="Compare before and after"
        className="compare absolute -left-[22px] top-0 m-0 h-[62%] w-[calc(100%+44px)]"
      />
      <p className="pointer-events-none absolute left-[var(--inset)] top-7 bg-paper/80 px-3 py-2 text-[17px] font-semibold lg:top-10">
        Drag to sharpen
      </p>
    </div>
  );
}
