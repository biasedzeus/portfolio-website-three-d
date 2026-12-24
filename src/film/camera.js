import { clamp, mix, smooth } from "./math";
import { TURNS } from "./reframe";
import { durationOf } from "./scenes";
import { TIP } from "./summit";

/** Seconds the camera takes to travel from the last scene's shot to this one's. */
const TRAVEL_SECONDS = 2.2;
/** The same for the closing night, which the camera drifts into. */
const NIGHT_TRAVEL_SECONDS = 8;
const VALLEY_ASPECT = 16 / 9;
/** Height of the main summit in the valley. */
const SUMMIT = 0.294;
/** How far the picture keeps from the valley's left and right edges. */
const EDGE_X = 0.012;
/** When the closing drift begins, in seconds before the film ends. */
const DRIFT_LEAD = 8;
/** How long the closing move takes to come in, and to sway to both sides and back. */
const CLOSER_SECONDS = 28;
const SWAY_SECONDS = 72;

/**
 * Every scene is a slow move between two poses: centre x, centre y and zoom
 * within the valley, and optionally how far the foreground slides. `tall` is for narrow pictures, which only see a slice.
 */
const SHOTS = {
  open: { wide: [[0.5, 0.49, 1.16], [0.5, 0.5, 1.05]], tall: [[0.67, 0.5, 1.12], [0.67, 0.5, 1.02]] },
  nyayasetu: { wide: [[0.3, 0.6, 1.75], [0.325, 0.6, 2]], tall: [[0.302, 0.69, 1.66], [0.314, 0.7, 1.74]] },
  lumen: { wide: [[0.47, 0.53, 1.9], [0.57, 0.46, 1.18]], tall: [[0.47, 0.54, 1.5], [0.585, 0.48, 1.04]] },
  kestrel: { wide: [[0.4, 0.49, 1.36], [0.62, 0.46, 1.36]], tall: [[0.36, 0.53, 1.12], [0.78, 0.5, 1.12]] },
  halftone: { wide: [[0.6, 0.46, 1.4], [0.61, 0.45, 1.6]], tall: [[0.645, 0.49, 1.15], [0.65, 0.48, 1.3]] },
  upframe: { wide: [[0.6, 0.43, 1.6], [0.606, 0.41, 1.85]], tall: [[0.645, 0.45, 1.2], [0.645, 0.43, 1.35]] },
  granitestack: { wide: [[0.62, 0.45, 1.45], [0.615, 0.44, 1.65]], tall: [[0.64, 0.48, 1.2], [0.64, 0.47, 1.35]] },
  gethired: { wide: [[0.655, 0.4, 1.75], [0.665, 0.335, 2]], tall: [[0.665, 0.39, 1.35], [0.672, 0.34, 1.5]] },
  end: { wide: [[0.62, 0.43, 1.6], [0.55, 0.47, 1.15]], tall: [[0.66, 0.46, 1.3], [0.65, 0.49, 1.05]] },
};

/**
 * VFX AI tracks sideways past its summit, one glide for every new crop. For each
 * crop: how far across the screen the summit is, and the zoom. `height` is how
 * far down the screen its tip stays.
 */
const TRACK = {
  wide: { across: [0.61, 0.49, 0.37], zoom: [2.9, 3.15, 3.5], height: 0.27 },
  tall: { across: [0.66, 0.5, 0.35], zoom: [2, 2.25, 2.6], height: 0.26 },
};
const GLIDE_SECONDS = 2.1;
/** How much further the foreground slides than the sky over the whole track, as a share of the valley. */
const PARALLAX = 0.014;

/** Zoom is blended by ratio, so pushing in and pulling out feel equally fast. */
export const mixPose = (a, b, t) => [
  mix(a[0], b[0], t),
  mix(a[1], b[1], t),
  a[2] * Math.pow(b[2] / a[2], t),
  mix(a[3] ?? 0, b[3] ?? 0, t),
];

/** The first, second or third of `values`, or somewhere between two of them. */
const along = (values, at) => {
  const i = at < 1 ? 0 : 1;
  return mix(values[i], values[i + 1], at - i);
};

/** VFX AI's pose. It never quite stops between glides. */
function trackPose(progress, aspect, narrow) {
  const seconds = progress * durationOf("vfxai");
  const glides = TURNS.reduce((sum, turn) => sum + smooth((seconds - turn + 0.4) / GLIDE_SECONDS), 0);
  const at = mix(glides, 2 * progress, 0.25);
  const { wide, tall } = TRACK;
  const zoom = Math.exp(mix(...[wide, tall].map((track) => Math.log(along(track.zoom, at))), narrow));
  const across = mix(along(wide.across, at), along(tall.across, at), narrow);
  const height = mix(wide.height, tall.height, narrow);
  const { w, h } = sizeOf(zoom, aspect);
  return [TIP.u + (0.5 - across) * w, TIP.v + (0.5 - height) * h, zoom, (at / 2 - 0.5) * PARALLAX];
}

function shotPose(id, progress, aspect) {
  const narrow = smooth((1.35 - aspect) / 0.6);
  if (id === "vfxai") return trackPose(progress, aspect, narrow);
  const { wide, tall } = SHOTS[id];
  const move = smooth(progress);
  return mixPose(mixPose(...wide, move), mixPose(...tall, move), narrow);
}

/** Where a scene's shot comes to rest. */
export const restingPose = (id, aspect) => shotPose(id, 1, aspect);

/**
 * The camera at a moment of the film: it never cuts, it travels on from the scene before.
 * `held` is how long the film has been over, in seconds.
 */
export function poseAt({ id, elapsed, duration, previous }, aspect, held = 0) {
  const pose = shotPose(id, elapsed / duration, aspect);
  const drifting = elapsed - duration + DRIFT_LEAD + held;
  if (id === "end" && drifting > 0) return drift(pose, drifting, aspect);
  const travel = id === "end" ? NIGHT_TRAVEL_SECONDS : TRAVEL_SECONDS;
  if (!previous || elapsed >= travel) return pose;
  return mixPose(shotPose(previous, 1, aspect), pose, smooth(elapsed / travel));
}

/**
 * The closing move: in towards the mountain, then slowly from side to side for
 * as long as anyone watches. It starts before the last shot has settled, so
 * the camera never stops, and stays clear of the valley's edges, where it would.
 */
function drift([x, y, zoom], seconds, aspect) {
  const closer = smooth(seconds / CLOSER_SECONDS);
  const magnify = 1 + 0.2 * closer;
  const [restX, , restZoom] = restingPose("end", aspect);
  const { w } = viewOf([restX, 0.5, restZoom * 1.2], aspect);
  const reach = 0.075 * w;
  const middle = Math.min(restX + 0.02, 1 - w / 2 - EDGE_X - reach);
  const sway = Math.sin((seconds / SWAY_SECONDS) * 2 * Math.PI) * reach;
  return [
    x + (middle - restX + sway) * closer,
    // The summit stays at the same height on screen, so it never climbs over the title.
    SUMMIT + (y - SUMMIT) / magnify,
    zoom * magnify,
  ];
}

/** How much of the valley's width and height a zoom shows. */
const sizeOf = (zoom, aspect) => ({
  w: Math.min(1, aspect / VALLEY_ASPECT) / zoom,
  h: Math.min(1, VALLEY_ASPECT / aspect) / zoom,
});

/** The part of the valley a pose shows: centre and size, kept inside its edges. */
export function viewOf([x, y, zoom], aspect) {
  const { w, h } = sizeOf(zoom, aspect);
  return {
    cx: clamp(x, w / 2 + EDGE_X, 1 - w / 2 - EDGE_X),
    cy: clamp(y, h / 2 + 0.006, 1 - h / 2 - 0.006),
    w,
    h,
  };
}
