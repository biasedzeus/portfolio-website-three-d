import { ENGINEERING } from "../../data/profile";
import Reveal from "../ui/Reveal";
import SectionHeading from "../ui/SectionHeading";

const pad = (n) => String(n).padStart(2, "0");

export default function Engineering() {
  return (
    <section id="engineering" className="wrap py-[clamp(80px,10vw,160px)]">
      <SectionHeading title="Engineering" label="Systems I have built" />

      <div className="grid border-t border-line md:grid-cols-2">
        {ENGINEERING.map((item, i) => (
          <Reveal
            key={item.title}
            delay={(i % 2) * 80}
            className="flex flex-col gap-3.5 border-b border-line py-[clamp(28px,3vw,44px)] md:pr-[clamp(20px,3vw,48px)] md:even:border-l md:even:pl-[clamp(20px,3vw,48px)] md:even:pr-0"
          >
            <div className="flex items-baseline justify-between">
              <span data-thread className="label tabular-nums">{pad(i + 1)}</span>
              {item.stat && (
                <span className="text-sm">
                  <b className="type-cond mr-1.5 text-[28px]">{item.stat.value}</b>
                  <span className="text-mute">{item.stat.label}</span>
                </span>
              )}
            </div>
            <h3 className="type-display text-[clamp(22px,2vw,30px)] font-semibold leading-[1.12]">{item.title}</h3>
            <p className="max-w-[52ch] text-ink-2">{item.body}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
