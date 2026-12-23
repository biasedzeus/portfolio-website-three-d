import { portfolioProjects } from "../data/portfolioProjects";

/**
 * The film is one day. Each project is a scene; the sun rises on the first
 * frame and sets as the last card starts, however the scenes are cut.
 */
export const FULL_CUT = ["open", ...portfolioProjects.map((p) => p.id), "end"];

export const projectById = Object.fromEntries(portfolioProjects.map((p) => [p.id, p]));

const DEFAULT_SECONDS = 8;
const SECONDS = { open: 6, end: 12 };
export const durationOf = (id) => SECONDS[id] ?? DEFAULT_SECONDS;

const CARDS = {
  open: {
    title: "Bhanu Singh",
    clip: "Sunrise",
    kind: "Senior full stack engineer",
    summary: `Bhanu means sun. Drag it across the sky to move through ${portfolioProjects.length} projects in one day.`,
  },
  end: {
    title: "Say hello",
    clip: "Night",
    kind: "Open to roles",
    summary: "Based in India, working remotely with teams anywhere.",
  },
};

/** Everything the interface needs to describe a scene. */
export function describeScene(id) {
  const project = projectById[id];
  if (!project) return CARDS[id];
  return {
    title: project.title,
    clip: project.title,
    kind: `${project.category}. ${project.dates}.`,
    summary: project.summary,
    project,
  };
}

/** How a name breaks over two lines on a narrow screen. */
const NARROW_LINES = {
  open: ["Bhanu", "Singh"],
  end: ["Say", "hello"],
  vfxai: ["VFX", "AI"],
  nyayasetu: ["Nyaya", "Setu"],
  halftone: ["Half", "tone"],
  upframe: ["Up", "frame"],
  granitestack: ["Granite", "Stack"],
  gethired: ["Get", "Hired"],
};

export function titleLines(id, narrow) {
  const lines = (narrow && NARROW_LINES[id]) || [describeScene(id).title];
  return lines.map((line) => line.toUpperCase());
}

/** The `fx` number each scene uses in daylight.frag.glsl. */
export const EFFECT = {
  vfxai: 2, // everything outside the crop frame is dimmed
  nyayasetu: 3, // fog lifts off the valley
  lumen: 4, // cloud shadow slides away and the sun reaches the peaks
  kestrel: 5, // the ridge is plotted as a chart
  halftone: 6, // the valley turns into a print
  upframe: 7, // coarse pixels resolve into detail
  granitestack: 8, // a blueprint becomes the real thing
  gethired: 9, // lights come on across the valley
};
