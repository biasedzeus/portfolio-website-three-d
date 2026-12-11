import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import ProjectSketch from "./ProjectSketch";
import { useSmoothScroll } from "../../lib/smoothScroll";

const pad = (n) => String(n).padStart(2, "0");
const EASE = [0.22, 0.61, 0.12, 1];

function Section({ title, children }) {
  return (
    <section className="grid gap-x-8 gap-y-3 border-t border-line py-6 md:grid-cols-[180px_1fr]">
      <h3 className="label pt-1">{title}</h3>
      {children}
    </section>
  );
}

/** Slide-over case study. Rendered inside <AnimatePresence> by the parent. */
export default function CaseStudyPanel({ project, index, total, nextProject, onNext, onClose }) {
  const { lock } = useSmoothScroll();
  const panelRef = useRef(null);
  const closeRef = useRef(null);

  // Lock page scroll, wire Escape, and manage focus for the dialog's lifetime.
  useEffect(() => {
    const previouslyFocused = document.activeElement;
    lock(true);
    closeRef.current?.focus();

    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lock(false);
      previouslyFocused?.focus?.();
    };
  }, [lock, onClose]);

  // Reset scroll when paging to the next project.
  useEffect(() => {
    panelRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [project.id]);

  return (
    <div className="fixed inset-0 z-[100]">
      <motion.div
        className="absolute inset-0 bg-[rgba(21,20,19,0.4)]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.6, ease: EASE }}
        onClick={onClose}
      />
      <motion.aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="case-study-title"
        data-lenis-prevent
        className="absolute inset-y-0 right-0 w-full max-w-[880px] overflow-y-auto overscroll-contain bg-paper px-[clamp(20px,4vw,56px)] pb-16 text-ink"
        initial={{ x: "102%" }}
        animate={{ x: 0 }}
        exit={{ x: "102%" }}
        transition={{ duration: 0.9, ease: EASE }}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-paper py-5">
          <span className="label tabular-nums">
            {pad(index + 1)} / {pad(total)}
          </span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="rounded-full border border-line px-3.5 py-1.5 text-[13px] transition-colors hover:bg-ink hover:text-paper"
          >
            Close
          </button>
        </div>

        <h2
          id="case-study-title"
          className="mt-[clamp(40px,6vw,72px)] type-cond text-[clamp(60px,10vw,140px)] leading-[0.82]"
        >
          {project.title}
        </h2>
        <p className="mt-6 max-w-[32ch] text-[clamp(20px,1.9vw,26px)] type-display leading-[1.2] text-ink-2">
          {project.summary}
        </p>

        <dl className="mt-10 grid grid-cols-2 gap-4 border-t border-line pt-3.5 text-sm md:grid-cols-3">
          {[
            ["Role", project.role],
            ["When", project.dates],
            ["Type", project.category],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="label">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-10 aspect-[4/3] overflow-hidden rounded bg-paper-2">
          <ProjectSketch id={project.id} />
        </div>

        {project.site_URL && (
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            <a
              href={project.site_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-[14px] text-paper transition-opacity hover:opacity-85"
            >
              Visit live site <span aria-hidden="true">↗</span>
            </a>
            <span className="text-[13px] text-mute">
              {project.site_URL.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
            </span>
          </div>
        )}

        <div className="mt-12">
          <Section title="Context">
            <p className="max-w-[58ch] text-ink-2">{project.description}</p>
          </Section>
          <Section title="What I built">
            <ol>
              {project.features.map((f, i) => (
                <li key={f} className="grid grid-cols-[32px_1fr] border-b border-line py-2.5 text-ink-2 first:pt-0 last:border-0">
                  <span className="pt-0.5 text-[13px] tabular-nums text-mute">{pad(i + 1)}</span>
                  {f}
                </li>
              ))}
            </ol>
          </Section>
          <Section title="Engineering note">
            <p className="max-w-[58ch] text-ink-2">{project.note}</p>
          </Section>
          <Section title="Stack">
            <p className="text-ink-2">{project.techUsed.join(", ")}</p>
          </Section>
        </div>

        <button
          type="button"
          onClick={onNext}
          className="group mt-10 flex w-full items-end justify-between border-t border-ink pt-4 text-left"
        >
          <span>
            <span className="label block">Next project</span>
            <span className="mt-1.5 type-cond block text-[clamp(40px,6vw,80px)] transition-transform duration-700 ease-out-soft group-hover:translate-x-2.5">
              {nextProject.title}
            </span>
          </span>
          <span className="label tabular-nums">{pad(((index + 1) % total) + 1)} →</span>
        </button>
      </motion.aside>
    </div>
  );
}
