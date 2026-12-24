import { clamp, mix } from "./math";
import { durationOf } from "./scenes";

export const totalOf = (cut) => cut.reduce((sum, id) => sum + durationOf(id), 0);

/** Seconds of daylight: the whole film except the closing night scene. */
export const daylightOf = (cut) => totalOf(cut) - durationOf("end");

export function startOf(cut, id) {
  let start = 0;
  for (const other of cut) {
    if (other === id) return start;
    start += durationOf(other);
  }
  return 0;
}

/** Which scene is on screen at `time`, how far into it we are, and which came before it. */
export function sceneAt(cut, time) {
  let rest = time;
  let index = 0;
  while (index < cut.length - 1 && rest >= durationOf(cut[index])) {
    rest -= durationOf(cut[index]);
    index += 1;
  }
  const id = cut[index];
  const duration = durationOf(id);
  return { id, duration, elapsed: Math.min(rest, duration - 0.001), previous: cut[index - 1] };
}

/** How long the last light takes to leave the sky. */
const NIGHTFALL_SECONDS = 5.5;

/** Sun position: 0 is the eastern horizon, 1 the western one, above 1 is night. */
export function sunAt(cut, time) {
  const day = daylightOf(cut);
  if (time < day) return mix(0.045, 0.955, time / day);
  // Dusk starts at once, then the last of it lingers.
  const left = 1 - clamp((time - day) / NIGHTFALL_SECONDS);
  return mix(0.955, 1.16, 1 - left * left);
}
