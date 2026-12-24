import soundtrack from "../lib/soundtrack";
import DaylightRenderer from "./DaylightRenderer";
import { clamp } from "./math";
import { FULL_CUT } from "./scenes";
import { sceneAt, sunAt, totalOf } from "./timeline";

const WHEEL_SECONDS_PER_PIXEL = 0.014;
const MIN_FRAME_MS = 9.2; // draws every refresh, or every second one on 120 Hz screens and faster
const SLOW_FRAME_MS = 20;
const FRAMES_TO_JUDGE = 40;
const FLIGHT_SECONDS = 2;
const SAME_PRESS_MS = 500;
const DRAG_PIXELS = 6; // less than this is a click
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/**
 * Owns the playhead, the animation loop and the input on the picture.
 * React reads `getSnapshot()`; anything that changes every frame goes through
 * `onPlayhead` instead, so playing the film never re-renders the page.
 */
export default class FilmPlayer {
  snapshot = {
    cut: FULL_CUT,
    sceneId: "open",
    playing: true,
    ended: false, // resting on the last scene, with the camera still drifting
    rate: 1,
    mono: false,
    frame: "wide",
    message: "",
    supported: true,
  };
  listeners = new Set();
  time = 1.6;
  clock = 0;
  held = 0; // seconds since the film ended
  mono = 0;
  pointer = { x: 0, y: 0, easedX: 0, easedY: 0 };
  visible = true;

  subscribe = (listener) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = () => this.snapshot;

  update(patch) {
    this.snapshot = { ...this.snapshot, ...patch };
    this.listeners.forEach((listener) => listener());
    this.wake();
  }

  /** Connects the player to the page. Returns a function that disconnects it. */
  attach({ picture, canvas, onPlayhead, onClickToggle }) {
    this.onClickToggle = onClickToggle;
    this.picture = picture;
    this.onPlayhead = onPlayhead;
    this.visible = true;
    this.renderer = DaylightRenderer.create(canvas, () => this.wake());
    if (!this.renderer) this.update({ supported: false });

    const controller = new AbortController();
    const { signal } = controller;

    this.reducedMotion = window.matchMedia(REDUCED_MOTION);
    const applyMotionPreference = () => {
      if (!this.reducedMotion.matches) return;
      this.time = Math.max(this.time, 2.5);
      this.update({ playing: false });
    };
    applyMotionPreference();
    this.reducedMotion.addEventListener?.("change", applyMotionPreference, { signal });

    picture.addEventListener("wheel", this.onWheel, { passive: false, signal });
    picture.addEventListener("pointerdown", this.onPointerDown, { signal });
    picture.addEventListener("pointermove", this.onPointerMove, { signal });
    picture.addEventListener("pointerup", this.onPointerUp, { signal });
    picture.addEventListener("pointercancel", this.onPointerEnd, { signal });
    picture.addEventListener("pointerleave", this.onPointerLeave, { signal });
    canvas.addEventListener("webglcontextlost", (event) => event.preventDefault(), { signal });
    canvas.addEventListener(
      "webglcontextrestored",
      () => {
        this.renderer?.build();
        this.wake();
      },
      { signal }
    );

    const resize = new ResizeObserver(() => {
      this.renderer?.resize(picture.clientWidth, picture.clientHeight);
      // Resizing clears the canvas, so repaint in the same frame.
      this.paint();
    });
    resize.observe(picture);
    const visibility = new IntersectionObserver((entries) => {
      const { isIntersecting } = entries[entries.length - 1];
      if (isIntersecting === this.visible) return;
      this.visible = isIntersecting;
      // Nothing is drawn off screen, but the day goes on: catch up on the way back.
      if (isIntersecting) this.advance((performance.now() - this.leftAt) / 1000);
      else this.leftAt = performance.now();
      this.wake();
    });
    visibility.observe(picture);

    const renderer = this.renderer;
    document.fonts?.load("800 expanded 80px Archivo").then(() => {
      if (!renderer || renderer.disposed) return;
      renderer.titleKey = "";
      this.wake();
    }, () => {});
    this.wake();

    return () => {
      controller.abort();
      resize.disconnect();
      visibility.disconnect();
      cancelAnimationFrame(this.frameRequest);
      this.frameRequest = 0;
      this.renderer?.dispose();
      this.renderer = null;
    };
  }

  seek(time) {
    if (this.snapshot.ended) {
      this.flyFromHere();
      this.update({ ended: false });
    }
    this.time = clamp(time, 0, totalOf(this.snapshot.cut) - 0.01);
    this.wake();
  }

  /** Moves the playhead by hand, which stops playback. `progress` runs from 0 to 1. */
  scrub(progress) {
    const { cut, ended } = this.snapshot;
    const time = progress * totalOf(cut);
    // Once the film is over, pressing its first clip plays it again.
    if (ended && sceneAt(cut, time).id === cut[0]) {
      this.begin();
      this.restartedAt = performance.now();
      return;
    }
    // The slider can report the rest of that same press; it would stop the film again.
    if (performance.now() - this.restartedAt < SAME_PRESS_MS) return;
    this.flight = null;
    this.pause();
    this.seek(time);
  }

  /** Lets the camera travel to the next shot from wherever it is now. */
  flyFromHere() {
    const { pose, sun } = this.renderer ?? {};
    if (pose && !this.reducedMotion?.matches) this.flight = { pose, sun, progress: 0 };
  }

  pause() {
    if (this.snapshot.playing) this.update({ playing: false });
  }

  toggle = () => {
    const { playing, rate, cut } = this.snapshot;
    if (!playing && rate > 0 && this.time >= totalOf(cut) - 0.02) this.rewind();
    this.update({ playing: !playing });
  };

  rewind() {
    this.seek(0);
    this.flight = null; // the light dips instead
  }

  /** From the sunrise, together with the music. */
  begin = () => {
    this.rewind();
    if (!this.reducedMotion?.matches) this.update({ playing: true });
  };

  /** Makes one of the EDITS. */
  apply(edit) {
    const { time, ...patch } = edit.apply({ ...this.snapshot, time: this.time });
    if (time !== undefined) this.flyFromHere();
    // A change of look leaves a finished film where it is.
    const resting = this.snapshot.ended && time === undefined && patch.rate === undefined;
    if (resting) this.update(patch);
    else {
      this.update({ ...patch, playing: !this.reducedMotion?.matches });
      this.seek(time ?? this.time);
    }
  }

  // Scrolling moves the sun without stopping the film. At either end of the day the page takes over again.
  onWheel = (event) => {
    if (event.ctrlKey || window.scrollY > 1) return;
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    const pixels = event.deltaMode === 1 ? delta * 16 : delta;
    const atEnd = this.time >= totalOf(this.snapshot.cut) - 0.02;
    if ((pixels > 0 && atEnd) || (pixels < 0 && this.time <= 0)) return;
    event.preventDefault();
    event.stopPropagation();
    const { ended } = this.snapshot;
    this.seek(this.time + pixels * WHEEL_SECONDS_PER_PIXEL);
    // Scrolling back out of the finished night plays on from there.
    if (ended && !this.reducedMotion?.matches) this.update({ playing: true });
  };

  // A click plays or pauses; a drag moves the sun.
  onPointerDown = (event) => {
    if (event.button !== 0 || event.target.closest("a, button")) return;
    this.drag = { x: event.clientX, y: event.clientY, time: this.time, moving: false, startsMusic: soundtrack.isBlocked() };
    this.picture.setPointerCapture(event.pointerId);
  };

  onPointerMove = (event) => {
    const box = this.picture.getBoundingClientRect();
    this.pointer.x = ((event.clientX - box.left) / box.width) * 2 - 1;
    this.pointer.y = ((event.clientY - box.top) / box.height) * 2 - 1;
    if (this.drag && !this.drag.moving) {
      const { x, y } = this.drag;
      const across = Math.abs(event.clientX - x);
      const along = Math.abs(event.clientY - y);
      // An upright swipe is someone scrolling the page.
      const scrolling = event.pointerType === "touch" && along >= across;
      if (!scrolling && Math.hypot(across, along) > DRAG_PIXELS) {
        this.drag = { ...this.drag, x: event.clientX, time: this.time, moving: true };
        this.flight = null;
        this.picture.classList.add("is-dragging");
        this.pause();
      }
    }
    if (this.drag?.moving) {
      const moved = (event.clientX - this.drag.x) / box.width;
      this.seek(this.drag.time + moved * totalOf(this.snapshot.cut));
    }
    this.wake();
  };

  onPointerUp = () => {
    // The first click only starts the music, or it would stop the film at the same moment.
    if (this.drag && !this.drag.moving && !this.drag.startsMusic && !this.snapshot.ended) {
      this.toggle();
      this.onClickToggle?.();
    }
    this.onPointerEnd();
  };

  onPointerEnd = () => {
    this.drag = null;
    this.picture.classList.remove("is-dragging");
  };

  onPointerLeave = () => {
    this.pointer.x = 0;
    this.pointer.y = 0;
    this.wake();
  };

  wake() {
    if (this.frameRequest || !this.visible || !this.picture) return;
    this.lastFrame = 0;
    this.frameRequest = requestAnimationFrame(this.tick);
  }

  /** Moves the film on, whether or not anyone is watching. */
  advance(seconds) {
    const { playing, rate, cut } = this.snapshot;
    if (playing) {
      const end = totalOf(cut) - 0.01;
      this.time = clamp(this.time + seconds * rate, 0, end);
      if (rate > 0 && this.time === end) {
        this.held = 0;
        this.update({ playing: false, ended: true });
      } else if (rate < 0 && this.time === 0) this.update({ playing: false, rate: 1 });
    }
    const drifting = this.snapshot.ended && !this.reducedMotion?.matches;
    if (drifting) this.held += seconds;
    if (playing || drifting) this.clock += seconds;
  }

  tick = (now) => {
    this.frameRequest = 0;
    if (!this.visible) return;
    if (this.lastFrame && now - this.lastFrame < MIN_FRAME_MS) {
      this.frameRequest = requestAnimationFrame(this.tick);
      return;
    }
    if (this.lastFrame) this.watchSpeed(now - this.lastFrame);
    const seconds = this.lastFrame ? Math.min(0.25, (now - this.lastFrame) / 1000) : 0;
    this.lastFrame = now;

    const { mono, sceneId } = this.snapshot;
    this.advance(seconds);
    const drifting = this.snapshot.ended && !this.reducedMotion?.matches;

    if (this.flight) {
      this.flight.progress += seconds / FLIGHT_SECONDS;
      if (this.flight.progress >= 1) this.flight = null;
    }

    const ease = 1 - Math.exp(-seconds * 5);
    const { pointer } = this;
    const still = this.reducedMotion?.matches;
    const targetX = still ? 0 : pointer.x;
    const targetY = still ? 0 : pointer.y;
    const targetMono = mono ? 1 : 0;
    pointer.easedX += (targetX - pointer.easedX) * ease;
    pointer.easedY += (targetY - pointer.easedY) * ease;
    this.mono = still ? targetMono : this.mono + (targetMono - this.mono) * ease;

    const scene = this.paint();
    const settling =
      Math.abs(targetX - pointer.easedX) + Math.abs(targetY - pointer.easedY) + Math.abs(targetMono - this.mono) >
      0.004;
    if (this.snapshot.playing || drifting || settling || this.flight) {
      this.frameRequest ||= requestAnimationFrame(this.tick);
    }
    if (scene.id !== sceneId) this.update({ sceneId: scene.id });
  };

  /** Lowers the picture's resolution when frames keep arriving late. */
  watchSpeed(ms) {
    if (ms > 120 || this.keepQuality) return; // a background tab, not a slow one
    this.speed ??= { frames: 0, total: 0 };
    this.speed.frames += 1;
    this.speed.total += ms;
    if (this.speed.frames < FRAMES_TO_JUDGE) return;
    const average = this.speed.total / this.speed.frames;
    this.speed = null;
    if (average <= SLOW_FRAME_MS) return;
    // If a softer picture was no faster, something else sets the pace.
    if (average > this.slowAverage * 0.92) this.keepQuality = true;
    else this.renderer?.lowerQuality();
    this.slowAverage = average;
  }

  paint() {
    const { cut } = this.snapshot;
    const scene = sceneAt(cut, this.time);
    this.onPlayhead?.(this.time / totalOf(cut));
    this.renderer?.draw({
      scene,
      sun: sunAt(cut, this.time),
      clock: this.clock,
      held: this.snapshot.ended ? this.held : 0,
      mono: this.mono,
      pointerX: this.pointer.easedX,
      pointerY: this.pointer.easedY,
      still: this.reducedMotion?.matches,
      flight: this.flight,
    });
    return scene;
  }
}
