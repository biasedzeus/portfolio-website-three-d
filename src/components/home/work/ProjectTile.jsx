/** One project: a small working demo, then what it is and how it was built. */
export default function ProjectTile({ project, theme, full, demo }) {
  return (
    <article
      className={`tile relative flex min-w-0 flex-col justify-between gap-8 overflow-hidden py-7 lg:py-10 ${
        full ? "min-h-[660px] lg:min-h-[700px]" : ""
      }`}
      style={theme}
    >
      {demo}
      {full && <div className="min-h-[300px] flex-1" />}
      <div className={full ? "pointer-events-none relative [&_a]:pointer-events-auto [&_details]:pointer-events-auto" : "relative"}>
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-5">
          <div className="min-w-0 flex-[1_1_260px]">
            <h3 className="type-wide text-[clamp(32px,3.2vw,46px)]">{project.title}</h3>
            <p className="mt-3 max-w-[52ch] text-[17px] leading-snug">{project.summary}</p>
            <p className="mt-1.5 text-[var(--tile-ink-2)]">
              {project.role}, {project.dates}
            </p>
          </div>
          <a
            href={project.site_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="button flex-none bg-[var(--tile-accent)] text-[var(--tile-accent-ink)] hover:brightness-110"
          >
            Visit {project.title}
          </a>
        </div>

        <details className="group mt-3">
          <summary className="inline-flex min-h-[44px] cursor-pointer list-none items-center font-semibold underline decoration-current/40 underline-offset-4 [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">How it's built</span>
            <span className="hidden group-open:inline">Show less</span>
            <span className="sr-only">, {project.title}</span>
          </summary>
          <div className="max-w-[62ch] space-y-4 pt-2 leading-relaxed text-[var(--tile-ink-2)]">
            <ul className="list-disc space-y-1.5 pl-5">
              {project.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
            <p>{project.note}</p>
            <p>Built with {project.techUsed.join(", ")}.</p>
          </div>
        </details>
      </div>
    </article>
  );
}
