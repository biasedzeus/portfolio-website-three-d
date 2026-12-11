import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { EXPERTISE, STATS, TOOLKIT } from "../../data/profile";
import Reveal from "../ui/Reveal";

// Each entry is [text, isEmphasised].
const QUOTE = [
  ["I like the hard parts of building products: editors, complex state, data models and AI that people can", false],
  ["trust.", true],
];
const WORDS = QUOTE.flatMap(([text, em]) => text.split(" ").map((word) => ({ word, em })));

function Word({ progress, range, em, children }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <motion.span style={{ opacity }} className={`inline-block ${em ? "type-em" : ""}`}>
      {children}
    </motion.span>
  );
}

/** Pull-quote whose words light up as it scrolls through the viewport. */
function ScrollQuote() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const step = 1 / WORDS.length;

  return (
    <p
      ref={ref}
      data-thread
      className="max-w-[24ch] text-[clamp(32px,4.4vw,72px)] type-display leading-[1.02] md:max-w-none lg:w-11/12"
    >
      {WORDS.map(({ word, em }, i) =>
        reduce ? (
          <span key={i} className={em ? "type-em" : ""}>{word} </span>
        ) : (
          <span key={i}>
            <Word progress={scrollYProgress} range={[i * step, (i + 1) * step]} em={em}>
              {word}
            </Word>{" "}
          </span>
        )
      )}
    </p>
  );
}

function List({ title, children }) {
  return (
    <div>
      <h3 className="label mb-4">{title}</h3>
      <ul className="border-b border-line">{children}</ul>
    </div>
  );
}

export default function About() {
  return (
    <section id="about" className="wrap pb-[clamp(100px,12vw,180px)] pt-[clamp(80px,10vw,160px)]">
      <ScrollQuote />

      <div className="mt-[clamp(64px,9vw,128px)] grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-x-8">
        <Reveal className="max-w-[48ch] space-y-4 text-[17px] text-ink-2 md:col-span-5">
          <p>
            I'm Bhanu, a senior full stack engineer with 5+ years of experience. I build the whole product: interfaces
            like document editors and visual workspaces, and the APIs, databases, auth, payments and AI retrieval behind
            them.
          </p>
          <p>I work closely with designers, care about performance and detail, and write code other engineers can maintain.</p>
        </Reveal>

        <Reveal delay={80} className="md:col-span-3 md:col-start-7">
          <List title="Expertise">
            {EXPERTISE.map((item) => (
              <li key={item} className="border-t border-line py-2.5 text-[15px]">
                {item}
              </li>
            ))}
          </List>
        </Reveal>

        <Reveal delay={160} className="md:col-span-3 md:col-start-10">
          <List title="Toolkit">
            {TOOLKIT.map((tool) => (
              <li key={tool.name} className="flex justify-between gap-3 border-t border-line py-2.5 text-[15px]">
                {tool.name}
                <span className="text-[13px] text-mute">{tool.group}</span>
              </li>
            ))}
          </List>
        </Reveal>
      </div>

      <Reveal className="mt-[clamp(64px,8vw,120px)] grid grid-cols-2 gap-x-6 gap-y-10 border-t border-line pt-7 md:grid-cols-4">
        {STATS.map((stat) => (
          <div key={stat.label}>
            <b className="type-cond block text-[clamp(72px,10vw,180px)] leading-[0.8] [font-variation-settings:'wdth'_62]">
              {stat.value}
            </b>
            <span data-thread className="label mt-3 block">{stat.label}</span>
          </div>
        ))}
      </Reveal>
    </section>
  );
}
