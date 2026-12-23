// "Arpège" by Tony Anderson, cut to start 38 seconds in.
import url from "../assets/arpege-from-0m38.mp3";

const VOLUME = 0.6;
const FADE_IN = 4; // seconds
const FADE_OUT = 7;
const TOGGLE_FADE = 0.6;
const BLOCKED_AFTER = 500; // ms to wait before deciding the browser refused
const SILENT_TAIL = 5; // the recording's last seconds are almost silent, so the loop skips them

/**
 * The site's music: on from the start, looping with a fade at each end, until
 * someone turns it off. Browsers refuse to play sound before the first click
 * or key press, so where that applies it begins then.
 */
class Soundtrack {
  wanted = true;
  on = false; // whether it can actually be heard; the button shows this
  blocked = false; // the browser is waiting for a first click
  listeners = new Set();

  subscribe = (listener) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  isOn = () => this.on;
  isBlocked = () => this.blocked;

  start() {
    if (this.audio) return;
    this.audio = new Audio(url);
    // Volume goes through Web Audio because iPhones ignore the volume of an audio element.
    this.context = new AudioContext();
    this.toggleGain = this.context.createGain();
    this.loopGain = this.context.createGain();
    this.loopGain.gain.value = 0;
    this.context
      .createMediaElementSource(this.audio)
      .connect(this.toggleGain)
      .connect(this.loopGain)
      .connect(this.context.destination);

    this.audio.addEventListener("timeupdate", this.keepLooping);
    this.audio.addEventListener("ended", this.restart);
    this.audio.addEventListener("playing", this.refresh);
    this.context.addEventListener("statechange", this.refresh);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) this.silence();
      else if (this.wanted) this.play();
    });
    for (const type of ["pointerup", "click", "keydown"]) document.addEventListener(type, this.unlock, true);
    this.play();
    setTimeout(() => this.setState({ blocked: this.wanted && !this.on }), BLOCKED_AFTER);
  }

  setState({ on = this.on, blocked = this.blocked }) {
    if (on === this.on && blocked === this.blocked) return;
    this.on = on;
    this.blocked = blocked;
    this.listeners.forEach((listener) => listener());
  }

  play() {
    clearTimeout(this.pauseTimer);
    this.context.resume();
    this.audio.play().catch(() => {}); // refused until the first click; unlock() tries again
    this.fade(this.toggleGain, VOLUME, TOGGLE_FADE);
  }

  silence() {
    this.fade(this.toggleGain, 0, TOGGLE_FADE);
    clearTimeout(this.pauseTimer);
    this.pauseTimer = setTimeout(() => this.audio.pause(), TOGGLE_FADE * 1000);
  }

  toggle = () => {
    this.wanted = !this.on;
    if (this.wanted) this.play();
    else this.silence();
    this.refresh();
  };

  /** The first click or key press anywhere, except on the button, which does this itself. */
  unlock = (event) => {
    if (this.on || !this.wanted) return;
    if (!event.target.closest?.("[data-music]")) this.play();
  };

  refresh = () => {
    const audible = this.context.state === "running" && !this.audio.paused;
    // Hold the opening until it can be heard.
    if (audible && !this.begun) {
      this.begun = true;
      this.restart();
    }
    const on = this.wanted && this.begun === true;
    this.setState({ on, blocked: this.blocked && !on });
  };

  keepLooping = () => {
    const left = this.audio.duration - SILENT_TAIL - this.audio.currentTime;
    if (left <= 0) this.restart();
    else if (left < FADE_OUT && !this.ending) {
      this.ending = true;
      this.fade(this.loopGain, 0, left);
    }
  };

  restart = () => {
    this.ending = false;
    this.audio.currentTime = 0;
    this.loopGain.gain.cancelScheduledValues(0);
    this.loopGain.gain.value = 0;
    this.fade(this.loopGain, 1, FADE_IN);
    if (this.audio.paused) this.audio.play().catch(() => {});
  };

  fade({ gain }, volume, seconds) {
    const now = this.context.currentTime;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(gain.value, now);
    gain.linearRampToValueAtTime(volume, now + seconds);
  }
}

export default new Soundtrack();
