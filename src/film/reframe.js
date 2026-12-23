import { clamp, easeInOut, mix, smooth } from "./math";

/** The reframe's crop, as [x0, y0, x1, y1] on screen, and its name. */
const RATIOS = [
  { name: "16:9", ratio: 16 / 9, height: 0.44 },
  { name: "1:1", ratio: 1, height: 0.42 },
  { name: "9:16", ratio: 9 / 16, height: 0.52 },
];
export function reframe(t, [x, y], aspect) {
  const progress = clamp((t - 2.6) / 1.6, 0, RATIOS.length - 1);
  const index = Math.min(RATIOS.length - 2, Math.floor(progress));
  const move = easeInOut((progress - index - 0.5) / 0.5);
  const from = RATIOS[index];
  const to = RATIOS[index + 1];
  const enter = smooth((t - 1.3) / 1.1);
  // On a narrow picture the widest crop is held to the picture's width.
  const fit = ({ ratio, height }) => Math.min(height, (0.92 * aspect) / ratio);
  const h = mix(1.1, mix(fit(from), fit(to), move), enter);
  const w = mix(1.1, (h * Math.exp(mix(Math.log(from.ratio), Math.log(to.ratio), move))) / aspect, enter);
  const cx = mix(0.5, x, enter);
  const cy = mix(0.5, y - h * 0.16, enter);
  return { box: [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2], label: (move < 0.5 ? from : to).name, enter };
}
