import { useCallback, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { portfolioProjects } from "../../data/portfolioProjects";
import Reveal from "../ui/Reveal";
import SectionHeading from "../ui/SectionHeading";
import HoverPreview from "./HoverPreview";
import ProjectSketch from "./ProjectSketch";
import CaseStudyPanel from "./CaseStudyPanel";

const pad = (n) => String(n).padStart(2, "0");

function ArrowIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M4 14L14 4M14 4H6M14 4v8" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function ProjectRow({ project, index, onOpen, onHover }) {
  return (
    <Reveal
      as="article"
      data-project={project.id}
      onClick={() => onOpen(index)}
      onMouseEnter={() => onHover(project.id)}
      onMouseLeave={() => onHover(null)}
      className="group grid cursor-pointer grid-cols-[36px_minmax(0,1fr)_44px] items-start gap-x-[clamp(16px,2.4vw,40px)] gap-y-5 border-t border-line py-[clamp(32px,3.6vw,52px)] last:border-b md:grid-cols-[64px_minmax(0,1.1fr)_minmax(0,1fr)_48px]"
    >
      <span className="label pt-3 tabular-nums">{pad(index + 1)}</span>

      <div>
        <h3 className="type-cond text-[clamp(34px,5.2vw,84px)] transition-[color,font-variation-settings] duration-700 ease-out-soft group-hover:[font-variation-settings:'wdth'_80] [.work-list:hover_article:not(:hover)_&]:text-mute">
          {project.title}
        </h3>
        <span className="label mt-3.5 block">{project.category}</span>
      </div>

      <div className="col-start-2 col-end-4 max-w-[46ch] text-[15.5px] text-ink-2 md:col-auto md:pt-2">
        {project.description}
        <p className="mt-4 text-[13px] text-mute">{project.techUsed.slice(0, 6).join(", ")}</p>
      </div>

      <button
        type="button"
        aria-label={`Open ${project.title} case study`}
        onClick={(e) => {
          e.stopPropagation();
          onOpen(index);
        }}
        className="col-start-3 row-start-1 mt-1 grid h-11 w-11 place-items-center justify-self-end rounded-full border border-line transition-colors duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-paper md:col-start-4"
      >
        <span className="transition-transform duration-500 ease-out-soft group-hover:rotate-45">
          <ArrowIcon />
        </span>
      </button>

      <div className="col-start-2 col-end-4 aspect-[4/3] overflow-hidden rounded md:hidden">
        <ProjectSketch id={project.id} />
      </div>
    </Reveal>
  );
}

export default function Work() {
  const [hoveredId, setHoveredId] = useState(null);
  const [openIndex, setOpenIndex] = useState(null);

  const open = useCallback((i) => {
    setHoveredId(null);
    setOpenIndex(i);
  }, []);
  const close = useCallback(() => setOpenIndex(null), []);
  const next = useCallback(() => setOpenIndex((i) => (i + 1) % portfolioProjects.length), []);

  const total = portfolioProjects.length;

  return (
    <section id="work" className="wrap py-[clamp(100px,13vw,200px)]">
      <SectionHeading title="Selected" emphasis="work" label="2022 to present" />

      <div className="work-list">
        {portfolioProjects.map((project, i) => (
          <ProjectRow key={project.id} project={project} index={i} onOpen={open} onHover={setHoveredId} />
        ))}
      </div>

      <HoverPreview projects={portfolioProjects} activeId={openIndex === null ? hoveredId : null} onActiveChange={setHoveredId} />

      <AnimatePresence>
        {openIndex !== null && (
          <CaseStudyPanel
            key="case-study"
            project={portfolioProjects[openIndex]}
            index={openIndex}
            total={total}
            nextProject={portfolioProjects[(openIndex + 1) % total]}
            onNext={next}
            onClose={close}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
