export const clamp = (x, min = 0, max = 1) => Math.max(min, Math.min(max, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 4);
export const easeInOut = (x) => {
  const t = clamp(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
/** Starts and stops more gently than easeInOut; used for the camera. */
export const smooth = (x) => {
  const t = clamp(x);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
