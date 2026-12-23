import { FULL_CUT, durationOf, projectById } from "./scenes";
import { daylightOf, sceneAt, startOf, totalOf } from "./timeline";

/** Keeps the playhead on the scene that is showing, if the new cut still has it. */
function recut(next, { cut, time }) {
  const now = sceneAt(cut, time);
  return {
    cut: next,
    time: next.includes(now.id) ? startOf(next, now.id) + Math.min(now.elapsed, durationOf(now.id) - 0.1) : 0,
  };
}

const showFrom = (cut, id) => ({ cut, time: startOf(cut, id) + 0.01 });

/**
 * The edits a visitor can make. `apply` gets the film as { cut, time, mono, rate }
 * and returns only what changes.
 */
export const EDITS = [
  {
    label: "Only the AI work",
    apply: () => {
      const cut = FULL_CUT.filter((id) => !projectById[id] || projectById[id].ai);
      return { ...showFrom(cut, cut[1]), message: `The whole day now takes ${totalOf(cut)} seconds.` };
    },
  },
  {
    label: "Put Lumen first",
    apply: ({ cut }) => {
      const rest = cut.filter((id) => id !== "lumen" && id !== "open");
      return { ...showFrom(["open", "lumen", ...rest], "lumen"), message: "Lumen now opens the day." };
    },
  },
  { label: "Golden hour", apply: ({ cut }) => ({ time: daylightOf(cut) * 0.93, message: "Golden hour." }) },
  {
    label: "Northern lights",
    apply: ({ cut }) => ({ time: startOf(cut, "end") + 0.01, message: "Straight to the northern lights." }),
  },
  { label: "Make it vertical", apply: () => ({ frame: "tall", message: "Reframed to vertical." }) },
  {
    label: "Black and white",
    apply: ({ mono }) => ({ mono: !mono, message: mono ? "Colour is back." : "Black and white it is." }),
  },
  {
    label: "Play it backwards",
    apply: ({ rate }) => ({ rate: -rate, message: rate > 0 ? "The sun is going back up." : "Playing forwards." }),
  },
  {
    label: "Original cut",
    apply: (film) => ({
      ...recut(FULL_CUT, film),
      mono: false,
      frame: "wide",
      rate: 1,
      message: "Back to the original cut.",
    }),
  },
];
