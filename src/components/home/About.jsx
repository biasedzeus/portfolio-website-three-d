import { Link } from "react-router-dom";
import { EXPERTISE, STATS, TOOLKIT } from "../../data/profile";
import Reveal from "../ui/Reveal";

export default function About() {
  return (
    <section id="about" className="wrap scroll-mt-6 py-[clamp(72px,9vw,140px)]">
      <Reveal as="h2" className="type-wide max-w-[18ch] text-[clamp(36px,6vw,88px)]">
        I like the hard parts
      </Reveal>

      <div className="mt-[clamp(32px,4vw,56px)] grid gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        <Reveal className="max-w-[58ch] space-y-5 text-lg leading-relaxed text-ink-2">
          <p className="text-[clamp(20px,1.9vw,26px)] font-medium leading-snug text-ink">
            Editors, complex state, data models and AI that people can trust.
          </p>
          <p>
            I'm Bhanu, a senior full stack engineer with 5+ years of experience. I build the whole product: interfaces
            like document editors and visual workspaces, and the APIs, databases, auth, payments and AI retrieval behind
            them.
          </p>
          <p>I work closely with designers, care about performance and detail, and write code other engineers can maintain.</p>
          <p>
            <Link to="/resume" className="button button-quiet text-base">
              Read my resume
            </Link>
          </p>
        </Reveal>

        <Reveal>
          <dl className="grid grid-cols-2 gap-x-8 gap-y-8">
            {STATS.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse justify-end">
                <dt className="mt-2 text-ink-2">{stat.label}</dt>
                <dd className="type-wide text-[clamp(44px,5vw,72px)] text-accent">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>

      <div className="mt-[clamp(48px,6vw,88px)] grid gap-x-16 gap-y-12 md:grid-cols-2">
        <Reveal>
          <h3 className="text-xl font-bold">What I do</h3>
          <ul className="mt-4 space-y-2 text-lg text-ink-2">
            {EXPERTISE.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Reveal>
        <Reveal>
          <h3 className="text-xl font-bold">What I use</h3>
          <ul className="mt-4 space-y-2 text-lg text-ink-2">
            {TOOLKIT.map((tool) => (
              <li key={tool.name}>
                {tool.name} <span className="text-mute">({tool.group})</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
