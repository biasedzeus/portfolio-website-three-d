import { portfolioProjects } from "../../data/portfolioProjects";
import Reveal from "../ui/Reveal";

function Project({ project }) {
  return (
    <article className="grid gap-x-10 gap-y-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <a
        href={project.site_URL}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={-1}
        aria-hidden="true"
        className="self-start overflow-hidden rounded-md bg-paper-2"
      >
        <img
          {...project.shot}
          alt=""
          loading="lazy"
          className="h-auto w-full transition-transform duration-700 ease-out-soft hover:scale-[1.03]"
        />
      </a>

      <div>
        <h3 className="type-wide text-[clamp(28px,3.2vw,44px)]">{project.title}</h3>
        <p className="mt-2 text-mute">
          {project.category}. {project.role}, {project.dates}.
        </p>
        <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-ink-2">{project.description}</p>

        <details className="group mt-4">
          <summary className="text-link inline-block cursor-pointer list-none py-2 font-semibold [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">How it's built</span>
            <span className="hidden group-open:inline">Show less</span>
            <span className="sr-only">, {project.title}</span>
          </summary>
          <ul className="mt-2 max-w-[62ch] list-disc space-y-1.5 pl-5 leading-relaxed text-ink-2">
            {project.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
          <p className="mt-4 max-w-[62ch] leading-relaxed text-ink-2">{project.note}</p>
          <p className="mt-4 max-w-[62ch] text-mute">Built with {project.techUsed.join(", ")}.</p>
        </details>

        <a
          href={project.site_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="button button-quiet mt-4"
        >
          Visit {project.title}
        </a>
      </div>
    </article>
  );
}

/** The same work as the film, for people who would rather read. */
export default function Projects() {
  return (
    <section id="work" className="wrap scroll-mt-6 pb-[clamp(72px,9vw,140px)] pt-[clamp(64px,8vw,120px)]">
      <Reveal>
        <h2 className="type-wide text-[clamp(36px,6vw,88px)]">The day in detail</h2>
        <p className="mt-5 max-w-[52ch] text-lg leading-relaxed text-ink-2">
          Every project from the film, with what I did and how it works.
        </p>
      </Reveal>
      <div className="mt-[clamp(48px,6vw,88px)] space-y-[clamp(56px,7vw,104px)]">
        {portfolioProjects.map((project) => (
          <Reveal key={project.id}>
            <Project project={project} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
