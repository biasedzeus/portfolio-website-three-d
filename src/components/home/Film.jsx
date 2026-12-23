import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { EMAIL } from "../../data/profile";
import FilmPlayer from "../../film/FilmPlayer";
import { describeScene, durationOf } from "../../film/scenes";
import soundtrack from "../../lib/soundtrack";
import "./film.css";

const DIRECTIONS = [
  "Only the AI work",
  "Put Lumen first",
  "Golden hour",
  "Northern lights",
  "Make it vertical",
  "Black and white",
  "Play it backwards",
  "Original cut",
];
const SCRUB_STEPS = 1000;
const PLAY_ICON = "M4 1.5l14 8.5-14 8.5z";
const PAUSE_ICON = "M4 2h4v16H4zM12 2h4v16h-4z";

function PlayIcon({ playing, size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <path d={playing ? PAUSE_ICON : PLAY_ICON} fill="currentColor" />
    </svg>
  );
}

function Caption({ sceneId, open, onToggle }) {
  const { kind, summary, project } = describeScene(sceneId);
  return (
    <div className={`film-caption ${project && open ? "is-open" : ""}`}>
      <div className="flex max-w-[560px] flex-col gap-2.5">
        <p className="font-medium leading-snug">{kind}</p>
        <p className="film-summary text-[25px] font-semibold leading-tight [text-wrap:balance]">{summary}</p>
        {project && open && (
          <ul className="list-disc pl-5 leading-normal">
            {project.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
            <li>Built with {project.techUsed.slice(0, 5).join(", ")}</li>
          </ul>
        )}
        <div className="flex flex-wrap gap-2.5">
          {project && (
            <>
              <a className="button button-main" href={project.site_URL} target="_blank" rel="noopener noreferrer">
                Visit {project.title}
              </a>
              <button type="button" className="button button-quiet" aria-expanded={open} onClick={onToggle}>
                {open ? "Close" : "Details"}
              </button>
            </>
          )}
          {sceneId === "end" && (
            <a className="button button-main" href={`mailto:${EMAIL}`}>
              Email me
            </a>
          )}
        </div>
      </div>
      {project && (
        <a className="film-shot" href={project.site_URL} target="_blank" rel="noopener noreferrer">
          <img
            {...project.shot}
            alt={`${project.title} on screen`}
            draggable="false"
            className="h-auto w-full rounded-md shadow-[0_18px_40px_rgb(0_0_0/0.45)]"
          />
        </a>
      )}
    </div>
  );
}

function DirectionForm({ onSubmit }) {
  const [text, setText] = useState("");
  return (
    <form
      className="flex rounded-lg bg-white p-[3px]"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(text);
        setText("");
      }}
    >
      <label htmlFor="film-direction" className="sr-only">
        Tell me how to edit this film
      </label>
      <input
        id="film-direction"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Direct it: “put Lumen first”"
        autoComplete="off"
        className="min-w-0 flex-1 rounded-md bg-transparent px-3.5 font-medium text-[#14181F] placeholder:text-[#5B6270]"
      />
      <button type="submit" className="button button-main !min-h-[44px] shrink-0 !px-[18px]">
        Cut it
      </button>
    </form>
  );
}

/** The home page's opening: one day over a mountain valley, with a scene per project. */
export default function Film() {
  const [player] = useState(() => new FilmPlayer());
  const film = useSyncExternalStore(player.subscribe, player.getSnapshot);
  const musicBlocked = useSyncExternalStore(soundtrack.subscribe, soundtrack.isBlocked);
  const [openScene, setOpenScene] = useState(null);
  const [clicks, setClicks] = useState(0);
  const pictureRef = useRef(null);
  const canvasRef = useRef(null);
  const sunRef = useRef(null);
  const scrubRef = useRef(null);

  useEffect(
    () =>
      player.attach({
        picture: pictureRef.current,
        canvas: canvasRef.current,
        onClickToggle: () => setClicks((count) => count + 1),
        onPlayhead: (progress) => {
          sunRef.current.style.left = `${progress * 100}%`;
          scrubRef.current.value = progress * SCRUB_STEPS;
        },
      }),
    [player]
  );

  const { cut, sceneId, playing, frame, message, supported } = film;
  const scene = describeScene(sceneId);
  const detailsOpen = openScene === sceneId;

  const toggleDetails = () => {
    setOpenScene(detailsOpen ? null : sceneId);
    if (!detailsOpen) player.pause();
  };
  const run = (text) => {
    setOpenScene(null);
    player.direct(text);
  };

  return (
    <section className="film" id="top" aria-label="Projects, told as one day in the mountains">
      <h1 className="sr-only">Bhanu Singh, senior full stack engineer</h1>

      <div className={`film-frame ${frame === "tall" ? "is-tall" : ""}`}>
        <div className="film-picture" ref={pictureRef}>
          <canvas ref={canvasRef} role="img" aria-label={`Mountain valley with the title ${scene.title}`} />
          {!supported && (
            <p className="type-wide absolute inset-x-[4%] top-[18%] text-[clamp(44px,9vw,120px)]">{scene.title}</p>
          )}
          {clicks > 0 && (
            <div key={clicks} className="film-flash" aria-hidden="true">
              <PlayIcon playing={!playing} size={34} />
            </div>
          )}
          {/* Browsers stay silent until a first click, so ask for it. */}
          {musicBlocked && sceneId === "open" && (
            <button type="button" onClick={player.begin} className="film-begin button button-main gap-3">
              <PlayIcon playing={false} size={18} />
              Play with music
            </button>
          )}
          <Caption sceneId={sceneId} open={detailsOpen} onToggle={toggleDetails} />
        </div>
      </div>

      <div className="film-deck">
        <div className="film-bar">
          <button
            type="button"
            onClick={player.toggle}
            aria-label={playing ? "Pause" : "Play"}
            className="grid h-[50px] w-[50px] shrink-0 place-items-center rounded-full bg-ink/[0.16] transition-colors hover:bg-ink/25"
          >
            <PlayIcon playing={playing} size={20} />
          </button>
          <DirectionForm onSubmit={run} />
          <div className="film-chips">
            {DIRECTIONS.map((label) => (
              <button
                key={label}
                type="button"
                onClick={() => run(label)}
                className="button button-quiet !min-h-[44px] shrink-0 !px-4 text-[15px] !font-semibold"
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <p aria-live="polite" className="min-h-[20px] text-[15px] font-medium leading-tight">
          {message || (
            <>
              <span className="[@media(hover:none)]:hidden">
                Click the mountains to play or pause. Drag the sky, scroll, or tell me how to cut it.
              </span>
              {/* On touch screens a swipe up scrolls the page, so only offer the drag. */}
              <span className="hidden [@media(hover:none)]:inline">Tap to play or pause, drag to move the sun.</span>
            </>
          )}
        </p>

        <div className="film-track">
          <div aria-hidden="true" className="absolute inset-0 flex gap-1">
            {cut.map((id) => (
              <div
                key={id}
                className={`film-clip ${id === sceneId ? "is-on" : ""}`}
                style={{ flex: `${durationOf(id)} 1 0` }}
              >
                <span className="block whitespace-nowrap pt-2 text-sm font-semibold">{describeScene(id).clip}</span>
              </div>
            ))}
          </div>
          <div ref={sunRef} className="film-sun" aria-hidden="true" />
          <input
            ref={scrubRef}
            type="range"
            min="0"
            max={SCRUB_STEPS}
            step="5"
            defaultValue="0"
            onChange={(event) => player.scrub(event.target.value / SCRUB_STEPS)}
            aria-label="Move the sun through the day"
            aria-valuetext={scene.clip}
          />
        </div>
      </div>
    </section>
  );
}
