import avifUrl from "../assets/film/summit.avif";
import jpgUrl from "../assets/film/summit.jpg";
import { smooth } from "./math";
import { loadBitmap } from "./terrain";

/**
 * A sharper view of the mountain VFX AI reframes around, for when the camera is
 * close. It is rendered from the same terrain as the valley's own maps, so the
 * two match everywhere and the shader can fade between them.
 */

/** The mountain's highest point, in the valley. */
export const TIP = { u: 0.2245, v: 0.5439 };
/** How far away it is, as stored in the terrain. */
export const SUMMIT_DEPTH = 0.67;
/** The part of the valley the sharper view covers: left, top, width, height. */
export const CLOSE_UP = [0.14, 0.525, 0.18, 0.21];

export const loadSummit = () => loadBitmap(avifUrl).catch(() => loadBitmap(jpgUrl));

/** How much of the sharper view to use. `viewHeight` is how much of the valley's height is on screen. */
export const summitDetail = (viewHeight) => smooth((1 / viewHeight - 1.2) / 0.7);
