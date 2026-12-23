import { useState } from "react";
import Choices from "../Choices";
import useAutoplay from "../useAutoplay";

const LINES = [
  "Led 6 engineers on the frontend architecture",
  "Rich-text editor core on ProseMirror and Tiptap",
  "A form engine that turns SQL schemas into React forms",
  "Streamed answers that cite the exact passage",
  "Chat editing, where prompts become timeline operations",
];
const JOBS = [
  { value: "frontend", label: "Frontend lead", order: [0, 1, 2, 4, 3] },
  { value: "ai", label: "AI engineer", order: [3, 4, 1, 0, 2] },
  { value: "platform", label: "Platform engineer", order: [2, 1, 0, 3, 4] },
];

/** GetHired: the same resume, reordered for the job. The two best lines are marked. Tries each job until someone picks. */
export default function TailoredResume() {
  const [job, setJob] = useState("frontend");
  const { ref, stop } = useAutoplay(() => {
    setJob((now) => JOBS[(JOBS.findIndex((j) => j.value === now) + 1) % JOBS.length].value);
  }, 3000);
  const { order } = JOBS.find((j) => j.value === job);
  return (
    <div ref={ref}>
      <Choices
        label="Apply for"
        options={JOBS}
        value={job}
        onChange={(next) => {
          stop();
          setJob(next);
        }}
      />
      <ul className="relative mt-5 h-[312px] overflow-hidden rounded-md bg-white">
        {LINES.map((line, i) => {
          const place = order.indexOf(i);
          return (
            <li
              key={line}
              className="resume-line absolute inset-x-5 top-3 flex h-[52px] items-center leading-tight"
              style={{ transform: `translateY(${place * 58}px)`, transitionDelay: `${place * 60}ms` }}
            >
              <span className={`marker py-[3px] ${place < 2 ? "is-marked font-semibold text-[var(--tile-ink)]" : "text-[var(--tile-ink-2)]"}`}>
                {line}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
