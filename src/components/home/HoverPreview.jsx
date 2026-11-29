import { useEffect, useRef } from "react";
import ProjectSketch from "./ProjectSketch";

const OFFSET_X = 60;
const EASE = 0.12;

/**
 * Floating sketch that trails the pointer while a project row is hovered.
 * Position is driven by refs + rAF, so pointer movement never re-renders React,
 * and the animation loop only runs while a row is hovered.
 * Desktop (hover-capable pointers) only; rows show inline thumbnails otherwise.
 */
export default function HoverPreview({ activeId, onActiveChange }) {
  const boxRef = useRef(null);
  const pointer = useRef({ x: -1, y: -1 });
  const activeRef = useRef(activeId);
  const startLoop = useRef(() => {});
  // Keep the last sketch mounted while the card fades out.
  const shownRef = useRef(null);
  if (activeId) shownRef.current = activeId;
  const shownId = shownRef.current;

  useEffect(() => {
    const box = boxRef.current;
    if (!box || !window.matchMedia("(hover: hover)").matches) return undefined;

    const pos = { x: 0, y: 0 };
    let frame = 0;
    let scrollFrame = 0;
    let placed = false;

    const tick = () => {
      pos.x += (pointer.current.x + OFFSET_X - pos.x) * EASE;
      pos.y += (pointer.current.y - pos.y) * EASE;
      box.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      frame = activeRef.current ? requestAnimationFrame(tick) : 0;
    };

    startLoop.current = () => {
      if (frame || pointer.current.x < 0) return;
      if (!placed) {
        pos.x = pointer.current.x + OFFSET_X;
        pos.y = pointer.current.y;
        placed = true;
      }
      frame = requestAnimationFrame(tick);
    };

    const onMove = (e) => {
      pointer.current = { x: e.clientX, y: e.clientY };
      if (activeRef.current) startLoop.current();
    };

    // Rows scroll under a still pointer without firing mouseenter/leave.
    // Hit-testing is throttled to one check per frame.
    const checkUnderPointer = () => {
      scrollFrame = 0;
      const { x, y } = pointer.current;
      if (x < 0) return;
      const row = document.elementFromPoint(x, y)?.closest("[data-project]");
      const id = row ? row.dataset.project : null;
      if (id !== activeRef.current) onActiveChange(id);
    };
    const onScroll = () => {
      if (!scrollFrame && (activeRef.current || pointer.current.x >= 0)) {
        scrollFrame = requestAnimationFrame(checkUnderPointer);
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(scrollFrame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, [onActiveChange]);

  // Keep the loop's view of the active row current, and wake it on hover.
  useEffect(() => {
    activeRef.current = activeId;
    if (activeId) startLoop.current();
  }, [activeId]);

  return (
    <div
      ref={boxRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-40 hidden aspect-[4/3] w-[min(400px,30vw)] will-change-transform [@media(hover:hover)_and_(min-width:860px)]:block"
    >
      <div
        className={`relative h-full w-full overflow-hidden rounded bg-[#EEECE6] shadow-[0_40px_80px_-30px_rgba(21,20,19,0.35)] transition-[opacity,transform] duration-500 ease-out-soft ${
          activeId ? "scale-100 opacity-100" : "scale-90 opacity-0"
        }`}
      >
        {/* Only one sketch is mounted, so hidden SMIL animations don't run. */}
        {shownId && <ProjectSketch key={shownId} id={shownId} />}
      </div>
    </div>
  );
}
