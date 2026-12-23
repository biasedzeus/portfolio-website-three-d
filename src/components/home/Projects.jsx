import { portfolioProjects } from "../../data/portfolioProjects";
import Reveal from "../ui/Reveal";
import ProjectTile from "./work/ProjectTile";
import { rows, tiles } from "./work/tiles";

const byId = Object.fromEntries(portfolioProjects.map((project) => [project.id, project]));

/** The film's projects again, each one doing a small version of its own trick. */
export default function Projects() {
  return (
    <section id="work" className="scroll-mt-6 pt-[clamp(64px,8vw,120px)]">
      <Reveal className="wrap pb-[clamp(36px,4vw,56px)]">
        <h2 className="type-wide text-[clamp(36px,6vw,88px)]">The day in detail</h2>
        <p className="mt-5 max-w-[52ch] text-lg leading-relaxed text-ink-2">
          Eight projects. Each one shows you what it does, so go ahead and press things.
        </p>
      </Reveal>
      {rows.map(({ ids, split }) => (
        <div key={ids[0]} className={split ? "tile-row" : undefined} style={split ? { "--split": split } : undefined}>
          {ids.map((id) => (
            <ProjectTile key={id} project={byId[id]} full={!split} {...tiles[id]} />
          ))}
        </div>
      ))}
    </section>
  );
}
