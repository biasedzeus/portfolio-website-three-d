import avifUrl from "../assets/film/lookout.avif";
import jpgUrl from "../assets/film/lookout.jpg";
import { clamp, smooth } from "./math";
import { durationOf } from "./scenes";
import { loadBitmap } from "./terrain";

/**
 * The person VFX AI reframes around. They were modelled in 3D and rendered to
 * a sheet of 24 frames holding colour, facing and coverage, so the shader can
 * light them with the same sun as the mountains.
 */

/** Where along the valley their peak is. */
export const LOOKOUT_PEAK = 0.2254;

/** One metre, as a fraction of the valley's height. */
const METRE = 0.0148;
const FRAME = { width: 160, height: 192, metre: 78, feetX: 80, feetY: 182 };
const RAISE_FRAMES = 8;
const WAVE_FRAMES = 16;
const FRAMES_PER_SECOND = 14;

export const loadLookout = () => loadBitmap(avifUrl).catch(() => loadBitmap(jpgUrl));

/** Their frame, visibility and box in the valley, or null when they are not there. */
export function lookoutAt({ id, elapsed, previous }, ground) {
  let alpha = 0;
  if (id === "vfxai") alpha = previous ? smooth((elapsed - 0.2) / 0.9) : 1;
  // They stay until the camera is on its way to the next shot.
  else if (previous === "vfxai") alpha = 1 - clamp((elapsed - 0.5) / 0.8);
  if (alpha <= 0) return null;

  // The arm goes up once, then the wave repeats.
  const seconds = id === "vfxai" ? elapsed : durationOf("vfxai") + elapsed;
  const played = Math.floor(Math.max(0, seconds - 2.2) * FRAMES_PER_SECOND);
  const frame = played < RAISE_FRAMES ? played : RAISE_FRAMES + ((played - RAISE_FRAMES) % WAVE_FRAMES);
  const up = METRE / FRAME.metre;
  const across = (up * 9) / 16;
  const left = LOOKOUT_PEAK - FRAME.feetX * across;
  const top = ground + 0.0012 - FRAME.feetY * up;
  return { frame, alpha, box: [left, top, left + FRAME.width * across, top + FRAME.height * up] };
}
