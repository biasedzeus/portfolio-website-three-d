import light1280 from "../assets/film/light-1280.avif";
import light2560 from "../assets/film/light-2560.avif";
import light4096 from "../assets/film/light-4096.avif";
import lightFallback from "../assets/film/light-2560.jpg";
import material1280 from "../assets/film/material-1280.avif";
import material2560 from "../assets/film/material-2560.avif";
import material4096 from "../assets/film/material-4096.avif";
import materialFallback from "../assets/film/material-2560.jpg";
import surface1280 from "../assets/film/surface-1280.avif";
import surface2560 from "../assets/film/surface-2560.avif";
import surface4096 from "../assets/film/surface-4096.avif";
import surfaceFallback from "../assets/film/surface-2560.jpg";

const PREVIEW = { surface: surface1280, light: light1280, material: material1280 };
const MEDIUM = { surface: surface2560, light: light2560, material: material2560 };
const LARGE = { surface: surface4096, light: light4096, material: material4096 };
// For browsers that cannot decode AVIF.
const FALLBACK = { surface: surfaceFallback, light: lightFallback, material: materialFallback };

export async function loadBitmap(url) {
  const response = await fetch(url);
  // These hold normals, distance and snow, not colours, so they must not be colour-managed.
  return createImageBitmap(await response.blob(), {
    premultiplyAlpha: "none",
    colorSpaceConversion: "none",
  });
}

async function loadSet({ surface, light, material }) {
  const [a, b, c] = await Promise.all([surface, light, material].map(loadBitmap));
  return { surface: a, light: b, material: c };
}

/**
 * Calls `onLoad` with a small version of the valley as soon as possible, then
 * again with one detailed enough for this screen.
 */
export async function loadTerrain({ width, maxSize, onLoad }) {
  // Phones get the medium set whatever their pixel density, to save data and memory.
  const isPhone = Math.min(screen.width, screen.height) < 600 || innerWidth < 600;
  const best = width > 2900 && maxSize >= 4096 && !isPhone ? LARGE : MEDIUM;
  try {
    onLoad(await loadSet(PREVIEW));
    onLoad(await loadSet(best));
  } catch {
    try {
      onLoad(await loadSet(FALLBACK));
    } catch (error) {
      console.error(error);
    }
  }
}
