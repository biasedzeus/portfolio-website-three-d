import { useState } from "react";
import valley from "../../../../assets/work/valley.webp";
import Choices from "../Choices";
import useAutoplay from "../useAutoplay";

const FRAMES = [
  { value: "square", label: "Make it square", width: 400, height: 400 },
  { value: "vertical", label: "Make it vertical", width: 245, height: 436 },
  { value: "wide", label: "Back to wide", width: 560, height: 315 },
];

/** VFX AI: ask for a shape and the crop follows. Cycles by itself until someone picks. */
export default function Reframe() {
  const [shape, setShape] = useState("wide");
  const { ref, stop } = useAutoplay(() => {
    setShape((now) => FRAMES[(FRAMES.findIndex((f) => f.value === now) + 1) % FRAMES.length].value);
  }, 2600);

  const frame = FRAMES.find((f) => f.value === shape);
  return (
    <div ref={ref}>
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        <img
          src={valley}
          width="1920"
          height="960"
          alt=""
          loading="lazy"
          className="h-full w-full object-cover object-[71%_50%] lg:object-[50%_40%]"
        />
        <div
          className="reframe-window"
          style={{ "--frame-w": `${frame.width}px`, "--frame-h": `${frame.height}px` }}
        />
      </div>
      <div className="relative">
        <p className="mb-3 text-[17px] font-semibold">Tell the editor what you need</p>
        <Choices
          label="Reframe the shot"
          options={FRAMES}
          value={shape}
          onChange={(next) => {
            stop();
            setShape(next);
          }}
        />
      </div>
    </div>
  );
}
