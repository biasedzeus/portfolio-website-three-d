export const NOISE_SIZE = 256;

const fract = (x) => x - Math.floor(x);

function randomAt(x, y) {
  let a = fract(x * 123.34);
  let b = fract(y * 345.45);
  const d = a * (a + 34.345) + b * (b + 34.345);
  a += d;
  b += d;
  return fract(a * b);
}

/**
 * A tile of random numbers for the sky and rock. Working them out in the shader
 * needs exact arithmetic, and phones round differently, which spoils the clouds
 * and northern lights. Each pixel holds its own number and those of the
 * neighbours to its right, below, and diagonally, so one read is enough.
 */
export function createNoise() {
  const signed = (i) => ((i + NOISE_SIZE / 2) % NOISE_SIZE) - NOISE_SIZE / 2;
  const value = (x, y) => Math.floor(randomAt(signed(x), signed(y)) * 256);
  const pixels = new Uint8Array(NOISE_SIZE * NOISE_SIZE * 4);
  for (let y = 0; y < NOISE_SIZE; y++) {
    for (let x = 0; x < NOISE_SIZE; x++) {
      pixels.set([value(x, y), value(x + 1, y), value(x, y + 1), value(x + 1, y + 1)], (y * NOISE_SIZE + x) * 4);
    }
  }
  return pixels;
}
