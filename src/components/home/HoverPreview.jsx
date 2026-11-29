import { useEffect, useRef } from "react";
import ProjectSketch from "./ProjectSketch";

const OFFSET_X = 60;
const EASE = 0.12;

/**
 * Floating sketch that trails the pointer while a project row is hovered.
 * Position is driven by refs + rAF, so pointer movement never re-renders React.
 * Desktop (hover-capable pointers) only; rows show inline thumbnails otherwise.
 */
export default function HoverPreview({ projects, activeId, onActiveChange }) {
  const boxRef = useRef(null);
  const pointer = useRef({ x: -1, y: -1 });

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return undefined;

    const pos = { x: 0, y: 0 };
    let frame = 0;
    let started = false;

    const tick = () => {
      pos.x += (pointer.current.x + OFFSET_X - pos.x) * EASE;
      pos.y += (pointer.current.y - pos.y) * EASE;
      box.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      frame = requestAnimationFrame(tick);
    };

    const onMove = (e) => {
      pointer.current = { x: e.clientX, y: e.clientY };
      if (!started) {
        started = true;
        pos.x = e.clientX + OFFSET_X;
        pos.y = e.clientY;
        frame = requestAnimationFrame(tick);
      }
    };

    // Rows scroll under a still pointer without firing mouseenter/leave.
    const onScroll = () => {
      const { x, y } = pointer.current;
      if (x < 0) return;
      const row = document.elementFromPoint(x, y)?.closest("[data-project]");
      onActiveChange(row ? row.dataset.project : null);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, [onActiveChange]);

  return (
    <div
      ref={boxRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-40 hidden aspect-[4/3] w-[min(400px,30vw)] [@media(hover:hover)_and_(min-width:860px)]:block"
    >
      <div
        className={`relative h-full w-full overflow-hidden rounded bg-[#EEECE6] shadow-[0_40px_80px_-30px_rgba(21,20,19,0.35)] transition-[opacity,transform] duration-500 ease-out-soft ${
          activeId ? "scale-100 opacity-100" : "scale-90 opacity-0"
        }`}
      >
        {projects.map((p) => (
          <div
            key={p.id}
            className={`absolute inset-0 transition-opacity duration-300 ${activeId === p.id ? "opacity-100" : "opacity-0"}`}
          >
            <ProjectSketch id={p.id} />
          </div>
        ))}
      </div>
    </div>
  );
}
