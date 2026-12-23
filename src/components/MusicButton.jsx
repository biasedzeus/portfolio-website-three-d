import { useEffect, useSyncExternalStore } from "react";
import soundtrack from "../lib/soundtrack";

/** Always on screen, because the music plays on every page until it is turned off. */
export default function MusicButton() {
  const on = useSyncExternalStore(soundtrack.subscribe, soundtrack.isOn);

  useEffect(() => soundtrack.start(), []);

  return (
    <button
      type="button"
      data-music
      onClick={soundtrack.toggle}
      aria-label="Music"
      aria-pressed={on}
      title={on ? "Turn music off" : "Turn music on"}
      className="fixed right-[var(--gutter)] top-[68px] z-[60] grid h-11 w-11 place-items-center rounded-full bg-paper/70 text-ink transition-colors hover:bg-paper sm:right-[calc(var(--gutter)+142px)] sm:top-3.5 print:hidden"
    >
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M2 8v6h4l5 4V4L6 8z" fill="currentColor" stroke="none" />
        <path d={on ? "M14 7.5a5 5 0 0 1 0 7M16.5 4.5a9 9 0 0 1 0 13" : "M14.5 8.5l5 5M19.5 8.5l-5 5"} />
      </svg>
    </button>
  );
}
