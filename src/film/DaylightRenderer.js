import { loadTerrain } from "./terrain";
import fragmentSource from "./daylight.frag.glsl?raw";
import { mixPose, poseAt, restingPose, viewOf } from "./camera";
import { clamp, easeInOut, easeOut, mix, smooth } from "./math";
import { EFFECT, titleLines } from "./scenes";
import { CLOSE_UP, SUMMIT_DEPTH, TIP, loadSummit, summitDetail } from "./summit";
import { reframe } from "./reframe";
import { NOISE_SIZE, createNoise } from "./noise";

const VERTEX_SOURCE = `
attribute vec2 a;
varying vec2 v;
void main() {
  v = vec2(a.x * .5 + .5, .5 - a.y * .5);
  gl_Position = vec4(a, 0., 1.);
}`;

const MAX_PIXELS = 4.4e6;
const MAX_PIXEL_RATIO = 2;
const MAX_TITLE_WIDTH = 2560;
const MIN_QUALITY = 0.5;
const VALLEY_ASPECT = 16 / 9;
const RIDGE_SAMPLES = 1024;
const RIDGE_ROWS = 576;
/** How far away the peaks are, as stored in the terrain; decides how much the pointer shifts them. */
const PEAK_DEPTH = 0.71;
/** The moment reduced motion shows, where the usual one falls halfway through a change. */
const STILL_AT = { vfxai: 6.6 };
/** Where on the mountain the halftone print starts, in valley coordinates. */
const PRINT_START = [0.655, 0.43];

/** Height of the skyline (0 top, 1 bottom) at evenly spaced points across the valley. */
function readRidge(material) {
  const canvas = document.createElement("canvas");
  canvas.width = RIDGE_SAMPLES;
  canvas.height = RIDGE_ROWS;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(material, 0, 0, RIDGE_SAMPLES, RIDGE_ROWS);
  const { data } = ctx.getImageData(0, 0, RIDGE_SAMPLES, RIDGE_ROWS);
  return Array.from({ length: RIDGE_SAMPLES }, (_, x) => {
    for (let y = 0; y < RIDGE_ROWS; y++) {
      const covered = data[(y * RIDGE_SAMPLES + x) * 4 + 2] / 255;
      if (covered > 0.5) return (y - (y ? data[((y - 1) * RIDGE_SAMPLES + x) * 4 + 2] / 255 : 0)) / RIDGE_ROWS;
    }
    return 1;
  });
}

/** Progress of a scene's effect. What it means is up to that effect in the shader. */
function effectProgress(id, t) {
  switch (id) {
    case "nyayasetu":
      return easeInOut((t - 0.9) / 3.6);
    case "lumen":
      return easeInOut((t - 1.2) / 5.2);
    case "halftone":
      return 1.4 * easeInOut((t - 2.3) / 1.9) * (1 - easeInOut((t - 6) / 1.4));
    case "upframe":
      return clamp((t - 2.6) / 3.4);
    case "granitestack":
      return easeInOut((t - 1.6) / 4) * 1.15;
    case "gethired":
      return clamp((t - 0.6) / 4.6);
    default:
      return 0;
  }
}

/** Effects fade in while the camera arrives and out before it leaves. */
const effectAmount = (id, t, duration) =>
  // Upframe is low resolution from the moment it appears.
  id === "upframe" ? clamp(t / 0.4) : smooth((t - 0.2) / 1.4) * smooth((duration - t) / 0.8);

/**
 * Draws one frame of the valley. The terrain is baked into two images, so the
 * shader only has to relight it for the sun's position; the scene's name is a
 * canvas texture that stands between the sky and the mountains, and the
 * mountains hide whatever part of it they cover.
 */
export default class DaylightRenderer {
  /** Returns null where WebGL is unavailable. */
  static create(canvas, onReady) {
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return null;
    try {
      return new DaylightRenderer(canvas, gl, onReady);
    } catch (error) {
      console.error(error);
      return null;
    }
  }

  constructor(canvas, gl, onReady) {
    this.canvas = canvas;
    this.gl = gl;
    this.onReady = onReady;
    this.width = 0;
    this.height = 0;
    this.titleKey = "";
    this.titleCanvas = document.createElement("canvas");
    this.labelCanvas = document.createElement("canvas");
    this.build();

    this.quality = 1;
    loadSummit().then(
      (summit) => {
        if (this.disposed) return;
        this.summit = summit;
        this.setTexture("Su", 5, summit);
        this.onReady();
      },
      (error) => console.error(error) // the film still plays, with a softer summit
    );
    loadTerrain({
      maxSize: gl.getParameter(gl.MAX_TEXTURE_SIZE),
      // How wide the whole valley is on this screen, in device pixels.
      width: Math.max(canvas.clientWidth, canvas.clientHeight * VALLEY_ASPECT) * (devicePixelRatio || 1),
      onLoad: (terrain) => {
        if (this.disposed) return;
        this.terrain = terrain;
        this.ridge = readRidge(terrain.material);
        this.uploadTerrain();
        this.titleKey = "";
        this.onReady();
      },
    });
  }

  build() {
    const { gl } = this;
    const compile = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
        throw new Error(gl.getShaderInfoLog(shader));
      }
      return shader;
    };

    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX_SOURCE));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentSource));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
      throw new Error(gl.getProgramInfoLog(program));
    }
    gl.useProgram(program);

    // One oversized triangle covers the screen.
    this.buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "a");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    this.program = program;
    this.uniforms = {};
    this.textures = {};
    // Flat stand-ins until the terrain has loaded.
    this.setTexture("A", 0, new Uint8Array([128, 128, 255, 255]));
    this.setTexture("B", 1, new Uint8Array([0, 255, 255, 255]));
    this.setTexture("M", 3, new Uint8Array([0, 128, 0, 255]));
    this.setTexture("La", 4, new Uint8Array([0, 0, 0, 255]));
    this.labelKey = "";
    this.setTexture("Su", 5, new Uint8Array([0, 0, 0, 255]));
    this.setTexture("No", 6, createNoise(), { size: NOISE_SIZE, filter: gl.NEAREST });
    if (this.summit) this.setTexture("Su", 5, this.summit);
    if (this.terrain) this.uploadTerrain();
    this.titleKey = "";
  }

  uploadTerrain() {
    this.setTexture("A", 0, this.terrain.surface);
    this.setTexture("B", 1, this.terrain.light);
    this.setTexture("M", 3, this.terrain.material);
  }

  setUniform(name, ...values) {
    const { gl } = this;
    if (!(name in this.uniforms)) this.uniforms[name] = gl.getUniformLocation(this.program, name);
    if (this.uniforms[name]) gl[`uniform${values.length}f`](this.uniforms[name], ...values);
  }

  /** `source` is an image, or the bytes of a square `size` pixels wide. */
  setTexture(name, unit, source, { size = 1, filter = this.gl.LINEAR } = {}) {
    const { gl } = this;
    gl.activeTexture(gl.TEXTURE0 + unit);
    if (!this.textures[name]) {
      this.textures[name] = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, this.textures[name]);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.uniform1i(gl.getUniformLocation(this.program, name), unit);
    }
    gl.bindTexture(gl.TEXTURE_2D, this.textures[name]);
    if (source instanceof Uint8Array) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, source);
    } else {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    }
  }

  /** Trades sharpness for speed on machines that cannot keep up. Returns false at the limit. */
  lowerQuality() {
    if (this.quality <= MIN_QUALITY) return false;
    this.quality = Math.max(MIN_QUALITY, this.quality * 0.8);
    this.resize(this.width, this.height);
    return true;
  }

  resize(width, height) {
    if (!width || !height) return;
    const ratio =
      this.quality * Math.min(MAX_PIXEL_RATIO, devicePixelRatio || 1, Math.sqrt(MAX_PIXELS / (width * height)));
    this.width = width;
    this.height = height;
    this.canvas.width = Math.max(2, Math.round(width * ratio));
    this.canvas.height = Math.max(2, Math.round(height * ratio));
    this.titleKey = "";
  }

  /** Height of the skyline at `u`, between 0 (top) and 1. */
  ridgeAt = (u) => {
    if (!this.ridge) return 0.6;
    const x = clamp(u, 0, 1) * RIDGE_SAMPLES - 0.5;
    const i = clamp(Math.floor(x), 0, RIDGE_SAMPLES - 2);
    return mix(this.ridge[i], this.ridge[i + 1], clamp(x - i));
  };

  /** Baseline for the name: low enough to stand behind the ridge, high enough to stay readable. */
  titleBaseline(id, textHeight) {
    if (!this.ridge) return this.height * 0.5;
    const aspect = this.width / this.height;
    const { cx, cy, w, h } = viewOf(restingPose(id, aspect), aspect);
    const samples = 60;
    const skyline = Array.from({ length: samples }, (_, i) => {
      const u = cx + (((i + 0.5) / samples) * 0.92 + 0.04 - 0.5) * w;
      return ((this.ridgeAt(u) - cy) / h + 0.5) * this.height;
    });

    const highest = textHeight + 84;
    // On a phone the words below take up more than half the picture.
    let y = this.height * (aspect < 0.7 ? 0.41 : 0.62);
    for (; y > highest; y -= 4) {
      const hidden = skyline.map((s) => clamp((y - s) / textHeight));
      const average = hidden.reduce((a, b) => a + b, 0) / samples;
      let worstLetter = 0;
      for (let i = 4; i < samples; i++) {
        const local = (hidden[i] + hidden[i - 1] + hidden[i - 2] + hidden[i - 3] + hidden[i - 4]) / 5;
        worstLetter = Math.max(worstLetter, local);
      }
      if (average < 0.12 && worstLetter < 0.19) break;
    }
    return Math.max(y, highest);
  }

  /** Redraws the name's texture, but only while its letters are moving. */
  drawTitle({ id, elapsed: t, duration }) {
    const entering = t < 1.9;
    const leaving = id !== "end" && t > duration - 0.55;
    const width = Math.min(MAX_TITLE_WIDTH, this.canvas.width);
    const scale = width / this.width;
    const height = Math.round(this.height * scale);
    const key = [id, width, height, entering || leaving ? t.toFixed(3) : "hold"].join();
    if (key === this.titleKey) return;
    this.titleKey = key;

    const canvas = this.titleCanvas;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "#fff";

    const narrow = this.width / this.height < 1.05;
    const lines = titleLines(id, narrow);
    const font = (size) => `800 expanded ${size}px Archivo, "Arial Black", sans-serif`;
    ctx.font = font(100);
    const fitWidth = Math.min(...lines.map((line) => ((width * 0.93) / ctx.measureText(line).width) * 100));
    const size = Math.min(fitWidth, (height * (narrow ? 0.2 : 0.34)) / 0.7);
    const capHeight = size * 0.7;
    const gap = capHeight * 0.16;
    const blockHeight = capHeight * lines.length + gap * (lines.length - 1);
    const baseline = this.titleBaseline(id, blockHeight / scale) * scale;
    const exit = leaving ? easeInOut((t - (duration - 0.55)) / 0.55) : 0;

    ctx.font = font(size);
    let letter = 0;
    lines.forEach((line, row) => {
      const left = narrow ? width * 0.035 : (width - ctx.measureText(line).width) / 2;
      const y = baseline - (lines.length - 1 - row) * (capHeight + gap);
      [...line].forEach((char, i) => {
        const enter = easeOut(t + 0.05 - letter++ * 0.055);
        const x = left + ctx.measureText(line.slice(0, i + 1)).width - ctx.measureText(char).width;
        ctx.fillText(char, x, y + (1 - enter) * height * 0.75 + exit * height * 0.6 * (1 + i * 0.04));
      });
    });
    this.setTexture("Ti", 2, canvas);
  }

  /** The crop's name, on a small dark tag the shader puts in its corner. */
  drawLabel(label) {
    const size = Math.round((15 * this.canvas.width) / this.width);
    const key = `${label},${size}`;
    if (key === this.labelKey) return;
    this.labelKey = key;
    const canvas = this.labelCanvas;
    const font = `700 ${size}px Archivo, sans-serif`;
    const ctx = canvas.getContext("2d");
    ctx.font = font;
    canvas.width = Math.ceil(ctx.measureText(label).width + size * 1.1);
    canvas.height = Math.round(size * 1.7);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#fff";
    ctx.font = font; // resizing the canvas cleared it
    ctx.fillText(label, size * 0.55, size * 1.2);
    this.setTexture("La", 4, canvas);
    this.setUniform("lab", canvas.width, canvas.height);
  }

  /** Ties a scene's effect to the mountain it plays out on. */
  placeEffect(scene, view, shift) {
    const { id, elapsed, duration } = scene;
    const onScreen = (u, v, depth = PEAK_DEPTH) => {
      const near = 0.9 - depth;
      return [(u - shift[0] * near - view.cx) / view.w + 0.5, (v - shift[1] * near - view.cy) / view.h + 0.5];
    };
    this.setUniform("topOn", this.summit ? summitDetail(view.h) : 0);
    this.setUniform("top", ...CLOSE_UP);
    this.setUniform("tip", TIP.u, TIP.v);
    if (id === "vfxai") {
      const { box, label } = reframe(elapsed, onScreen(TIP.u, TIP.v, SUMMIT_DEPTH), this.width / this.height);
      this.setUniform("win0", box[0], box[1]);
      this.setUniform("win1", box[2], box[3]);
      this.drawLabel(label);
    }
    if (id === "halftone") this.setUniform("fo", ...onScreen(...PRINT_START));
    if (id === "kestrel") {
      const across = clamp((elapsed - 1) / (duration - 1.6));
      this.setUniform("k", view.cx + view.w * mix(-0.56, 0.56, across));
    }
  }

  /**
   * `scene` comes from sceneAt(). `flight` carries the picture over from
   * wherever it was when someone jumped to another scene: { pose, sun, progress }.
   * `held` is how long the film has been resting on its last scene, in seconds.
   * `still` holds the camera, letters and effects in place for reduced motion.
   */
  draw({ scene: live, sun: liveSun, clock, held, mono, pointerX, pointerY, still, flight }) {
    const { gl } = this;
    if (!this.width || this.disposed || gl.isContextLost()) return;
    const aspect = this.width / this.height;
    const scene = still ? { ...live, elapsed: STILL_AT[live.id] ?? Math.min(5.4, live.duration - 1), previous: undefined } : live;
    const { id, elapsed, duration } = scene;

    let pose = still ? restingPose(id, aspect) : poseAt(scene, aspect, held);
    let sun = liveSun;
    if (flight) {
      const arrived = smooth(flight.progress);
      pose = mixPose(flight.pose, pose, arrived);
      sun = mix(flight.sun, sun, arrived);
    }
    this.pose = pose;
    this.sun = sun;
    const view = viewOf(pose, aspect);
    const shift = [pointerX * 0.008 + (pose[3] ?? 0), pointerY * 0.004];

    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    this.drawTitle(scene);

    this.setUniform("R", this.canvas.width, this.canvas.height);
    this.setUniform("C", view.cx, view.cy);
    this.setUniform("E", view.w, view.h);
    this.setUniform("Pa", ...shift);
    this.setUniform("S", sun);
    this.setUniform("t", clock);
    this.setUniform("gray", mono);
    // The night turns back into morning behind a dip in the light.
    this.setUniform("lt", still || id !== "open" ? 1 : 0.35 + 0.65 * clamp(elapsed / 0.5));
    this.setUniform("fx", EFFECT[id] ?? 0);
    this.setUniform("k", effectProgress(id, elapsed));
    this.setUniform("amt", effectAmount(id, elapsed, duration));

    this.placeEffect(scene, view, shift);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  dispose() {
    const { gl } = this;
    this.disposed = true;
    Object.values(this.textures).forEach((texture) => gl.deleteTexture(texture));
    gl.deleteBuffer(this.buffer);
    gl.deleteProgram(this.program);
  }
}
