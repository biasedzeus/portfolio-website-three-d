import { clamp, easeInOut, mix, smooth } from "./math";

/** `follow` is how closely the crop keeps to the summit; the rest of the way the summit slides through it. */
const RATIOS = [
  { name: "16:9", ratio: 16 / 9, height: 0.44, follow: 0.35 },
  { name: "1:1", ratio: 1, height: 0.44, follow: 0.6 },
  { name: "9:16", ratio: 9 / 16, height: 0.52, follow: 1 },
];
/** When each crop starts turning into the next, and how long that takes, in seconds. */
export const TURNS = [2.8, 4.8];
export const TURN_SECONDS = 1.2;

/** The reframe's crop, as [x0, y0, x1, y1] on screen, and its name. `x` and `y` are where the summit's tip is. */
export function reframe(t, [x, y], aspect) {
  const crop = TURNS.reduce((sum, start) => sum + easeInOut((t - start) / TURN_SECONDS), 0);
  const index = Math.min(RATIOS.length - 2, Math.floor(crop));
  const move = crop - index;
  const from = RATIOS[index];
  const to = RATIOS[index + 1];
  const enter = smooth((t - 1.3) / 1.1);
  // On a narrow picture the widest crop is held to the picture's width.
  const fit = ({ ratio, height }) => Math.min(height, (0.92 * aspect) / ratio);
  const height = mix(fit(from), fit(to), move);
  const width = (height * Math.exp(mix(Math.log(from.ratio), Math.log(to.ratio), move))) / aspect;
  const h = mix(1.1, height, enter);
  const w = mix(1.1, width, enter);
  // Keeps the whole frame, corners included, on a narrow screen.
  const margin = width / 2 + 0.03;
  const beside = mix(0.5, x, mix(from.follow, to.follow, move));
  const cx = mix(0.5, clamp(beside, margin, 1 - margin), enter);
  // The tip sits on the upper third.
  const cy = mix(0.5, y + h * 0.18, enter);
  return { box: [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2], label: (move < 0.5 ? from : to).name, enter };
}
