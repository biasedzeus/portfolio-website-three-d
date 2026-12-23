import { FULL_CUT, durationOf, projectById } from "./scenes";
import { daylightOf, sceneAt, startOf, totalOf } from "./timeline";

const squash = (text) => text.toLowerCase().replace(/\s/g, "");
const projects = Object.values(projectById);
const HELP = "I can cut, reorder, jump, reframe or change speed. Try “put Lumen first” or “remove Kestrel”.";

/**
 * Turns a typed direction into an edit. Plain keyword matching, no AI.
 * `film` is { cut, time, mono, rate }; the result holds only what changes.
 */
export function direct(text, film) {
  const words = text.toLowerCase().trim();
  if (!words) return null;

  const { cut, time, mono, rate } = film;
  const named = projects.filter((p) => squash(words).includes(squash(p.title)));
  const isNamed = (id) => named.some((p) => p.id === id);
  const first = named[0];

  const recut = (next, message) => {
    const removed = cut.length - next.length;
    const now = sceneAt(cut, time);
    const cutNote = removed > 0 ? `Cut ${removed} scene${removed > 1 ? "s" : ""}. ` : "";
    return {
      cut: next,
      time: next.includes(now.id)
        ? startOf(next, now.id) + Math.min(now.elapsed, durationOf(now.id) - 0.1)
        : 0,
      message: message ?? `${cutNote}The whole day now takes ${totalOf(next)} seconds.`,
    };
  };
  const recutAndShow = (next, id, message) => ({ ...recut(next, message), time: startOf(next, id) + 0.01 });

  if (/remove|cut out|drop|delete|without/.test(words) && first) {
    const next = cut.filter((id) => !isNamed(id));
    return next.length > 2 ? recut(next) : { message: "That would leave nothing to watch, so I kept it." };
  }
  if (/reset|original|undo|everything|start over/.test(words)) {
    return { ...recut(FULL_CUT, "Back to the original cut."), mono: false, frame: "wide", rate: 1 };
  }
  if (/first/.test(words) && first) {
    const rest = cut.filter((id) => id !== first.id && id !== "open");
    return recutAndShow(["open", first.id, ...rest], first.id, `${first.title} now opens the day.`);
  }
  if (/last/.test(words) && first) {
    const rest = cut.filter((id) => id !== first.id && id !== "end");
    return recutAndShow([...rest, first.id, "end"], first.id, `${first.title} now closes the day.`);
  }
  if (/\bai\b/.test(words) && !first) {
    const next = FULL_CUT.filter((id) => !projectById[id] || projectById[id].ai);
    return recutAndShow(next, next[1]);
  }
  if (/only|just/.test(words) && first) {
    return recutAndShow(FULL_CUT.filter((id) => !projectById[id] || isNamed(id)), first.id);
  }
  if (first) {
    const next = cut.includes(first.id) ? cut : FULL_CUT.filter((id) => cut.includes(id) || id === first.id);
    return { cut: next, time: startOf(next, first.id) + 0.01, message: `Jumped to ${first.title}.` };
  }

  if (/sunrise|dawn|morning/.test(words)) return { time: 0.8, message: "Back to sunrise." };
  if (/noon|midday/.test(words)) return { time: daylightOf(cut) / 2, message: "Noon." };
  if (/sunset|dusk|evening|golden/.test(words)) return { time: daylightOf(cut) * 0.93, message: "Golden hour." };
  if (/hire|contact|email|hello|night|aurora|northern|\bend\b/.test(words)) {
    return { time: startOf(cut, "end") + 0.01, message: "Straight to the northern lights." };
  }

  if (/vertical|tall|9.?16|phone|reel/.test(words)) return { frame: "tall", message: "Reframed to vertical." };
  if (/wide|16.?9|landscape/.test(words)) return { frame: "wide", message: "Back to widescreen." };
  if (/black|grey|gray|noir|b&w/.test(words)) {
    return { mono: !mono, message: mono ? "Colour is back." : "Black and white it is." };
  }
  if (/colou?r/.test(words)) return { mono: false, message: "Colour is back." };

  if (/reverse|backward/.test(words)) {
    return { rate: -rate, message: rate > 0 ? "The sun is going back up." : "Playing forwards." };
  }
  if (/fast|speed|quick/.test(words)) return { rate: 2, message: "Double speed." };
  if (/slow/.test(words)) return { rate: 0.5, message: "Half speed." };
  if (/normal/.test(words)) return { rate: 1, message: "Normal speed." };
  if (/stop|pause/.test(words)) return { playing: false, message: "Paused." };
  if (/\b(play|start|go|roll)\b/.test(words)) return { message: "Rolling." };

  return { message: HELP };
}
