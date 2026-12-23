import { clamp, mix, smooth } from "./math";

/** Seconds the camera takes to travel from the last scene's shot to this one's. */
export const TRAVEL_SECONDS = 2.2;
const VALLEY_ASPECT = 16 / 9;

/**
 * Every scene is a slow move between two poses: centre x, centre y and zoom
 * within the valley. `tall` is for narrow pictures, which only see a slice.
 */
const SHOTS = {
  open: { wide: [[0.5, 0.49, 1.16], [0.5, 0.5, 1.05]], tall: [[0.67, 0.5, 1.12], [0.67, 0.5, 1.02]] },
  vfxai: { wide: [[0.232, 0.572, 2.7], [0.236, 0.57, 3]], tall: [[0.227, 0.64, 1.85], [0.229, 0.638, 2.15]] },
  nyayasetu: { wide: [[0.3, 0.6, 1.75], [0.325, 0.6, 2]], tall: [[0.302, 0.69, 1.66], [0.314, 0.7, 1.74]] },
  lumen: { wide: [[0.47, 0.53, 1.9], [0.57, 0.46, 1.18]], tall: [[0.47, 0.54, 1.5], [0.585, 0.48, 1.04]] },
  kestrel: { wide: [[0.4, 0.49, 1.36], [0.62, 0.46, 1.36]], tall: [[0.36, 0.53, 1.12], [0.78, 0.5, 1.12]] },
  halftone: { wide: [[0.6, 0.46, 1.4], [0.61, 0.45, 1.6]], tall: [[0.645, 0.49, 1.15], [0.65, 0.48, 1.3]] },
  upframe: { wide: [[0.6, 0.43, 1.6], [0.606, 0.41, 1.85]], tall: [[0.645, 0.45, 1.2], [0.645, 0.43, 1.35]] },
  granitestack: { wide: [[0.62, 0.45, 1.45], [0.615, 0.44, 1.65]], tall: [[0.64, 0.48, 1.2], [0.64, 0.47, 1.35]] },
  gethired: { wide: [[0.655, 0.4, 1.75], [0.665, 0.335, 2]], tall: [[0.665, 0.39, 1.35], [0.672, 0.34, 1.5]] },
  end: { wide: [[0.62, 0.43, 1.6], [0.56, 0.47, 1.15]], tall: [[0.66, 0.46, 1.3], [0.65, 0.49, 1.05]] },
};

/** Zoom is blended by ratio, so pushing in and pulling out feel equally fast. */
export const mixPose = (a, b, t) => [
  mix(a[0], b[0], t),
  mix(a[1], b[1], t),
  a[2] * Math.pow(b[2] / a[2], t),
];

function shotPose(id, progress, aspect) {
  const { wide, tall } = SHOTS[id];
  const move = smooth(progress);
  return mixPose(mixPose(...wide, move), mixPose(...tall, move), smooth((1.35 - aspect) / 0.6));
}

/** Where a scene's shot comes to rest. */
export const restingPose = (id, aspect) => shotPose(id, 1, aspect);

/** The camera at a moment of the film: it never cuts, it travels on from the scene before. */
export function poseAt({ id, elapsed, duration, previous }, aspect) {
  const pose = shotPose(id, elapsed / duration, aspect);
  if (!previous || elapsed >= TRAVEL_SECONDS) return pose;
  return mixPose(shotPose(previous, 1, aspect), pose, smooth(elapsed / TRAVEL_SECONDS));
}

/** The part of the valley a pose shows: centre and size, kept inside its edges. */
export function viewOf([x, y, zoom], aspect) {
  const w = Math.min(1, aspect / VALLEY_ASPECT) / zoom;
  const h = Math.min(1, VALLEY_ASPECT / aspect) / zoom;
  return {
    cx: clamp(x, w / 2 + 0.012, 1 - w / 2 - 0.012),
    cy: clamp(y, h / 2 + 0.006, 1 - h / 2 - 0.006),
    w,
    h,
  };
}
