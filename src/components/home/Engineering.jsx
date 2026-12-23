import { ENGINEERING } from "../../data/profile";
import Reveal from "../ui/Reveal";

export default function Engineering() {
  return (
    <section id="engineering" className="bg-paper-2">
      <div className="wrap py-[clamp(72px,9vw,140px)]">
        <Reveal as="h2" className="type-wide text-[clamp(36px,6vw,88px)]">
          Systems I've built
        </Reveal>
        <div className="mt-[clamp(40px,5vw,72px)] grid gap-x-16 gap-y-12 md:grid-cols-2">
          {ENGINEERING.map((item) => (
            <Reveal key={item.title}>
              <h3 className="text-[clamp(22px,2vw,28px)] font-bold leading-tight">{item.title}</h3>
              <p className="mt-3 max-w-[56ch] text-lg leading-relaxed text-ink-2">{item.body}</p>
              {item.stat && (
                <p className="mt-3 text-lg font-semibold text-accent">
                  {item.stat.value} {item.stat.label}
                </p>
              )}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
