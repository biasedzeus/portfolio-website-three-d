import { memo, useId } from "react";

// Illustrative, animated UI sketches for each project (SVG + SMIL, no JS cost).
// Colours are fixed on purpose: these read as "screens" in both themes.
const C = {
  paper: "#EEECE6",
  panel: "#E4E1D9",
  ink: "#0E0E0D",
  mute: "#7C7A73",
  faint: "#D9D6CE",
  blue: "#2B3CF5",
  red: "#E8432E",
};
const FONT = "Space Mono, monospace";

function VfxSketch() {
  return (
    <>
      <rect x="20" y="20" width="250" height="150" rx="4" fill={C.ink} />
      <path d="M20 135 L80 95 L120 120 L180 70 L270 130 L270 170 L20 170Z" fill="#2a2a28" />
      <circle cx="200" cy="55" r="14" fill="#3a3a37" />
      <g>
        <rect x="118" y="20" width="56" height="150" fill="none" stroke={C.blue} strokeWidth="2" />
        <rect x="118" y="20" width="56" height="150" fill={C.blue} opacity=".12" />
        <text x="122" y="33" fontSize="8" fill="#fff">9:16</text>
        <animateTransform
          attributeName="transform"
          type="translate"
          values="-40 0;60 0;-40 0"
          dur="6s"
          calcMode="spline"
          keySplines=".45 0 .55 1;.45 0 .55 1"
          repeatCount="indefinite"
        />
      </g>
      <rect x="282" y="20" width="98" height="150" rx="4" fill={C.panel} />
      <rect x="290" y="30" width="80" height="26" rx="10" fill={C.ink} />
      <text x="296" y="46" fontSize="6.5" fill={C.paper}>cut pauses, reframe</text>
      <rect x="290" y="64" width="70" height="20" rx="10" fill="#fff" />
      <text x="296" y="77" fontSize="6.5" fill={C.ink}>✓ 14 cuts · 0:42</text>
      <rect x="290" y="92" width="62" height="20" rx="10" fill={C.blue}>
        <animate attributeName="opacity" values="1;.55;1" dur="1.6s" repeatCount="indefinite" />
      </rect>
      <text x="296" y="105" fontSize="6.5" fill="#fff">+ add B-roll</text>
      <g transform="translate(20 186)">
        <rect width="360" height="94" rx="4" fill={C.panel} />
        <g fontSize="7" fill={C.mute}>
          {["00:00", "00:10", "00:20", "00:30"].map((t, i) => (
            <text key={t} x={8 + i * 90} y="14">{t}</text>
          ))}
        </g>
        <rect x="8" y="22" width="78" height="18" rx="2" fill={C.ink} />
        <rect x="90" y="22" width="120" height="18" rx="2" fill={C.ink} />
        <rect x="214" y="22" width="136" height="18" rx="2" fill={C.ink} />
        <rect x="50" y="46" width="70" height="18" rx="2" fill={C.blue} />
        <rect x="230" y="46" width="60" height="18" rx="2" fill={C.blue} />
        <path
          d="M8 78 q8-10 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t6 0"
          stroke={C.mute}
          fill="none"
        />
        <rect x="8" y="18" width="1.5" height="72" fill={C.red}>
          <animate attributeName="x" values="8;350" dur="5s" repeatCount="indefinite" />
        </rect>
      </g>
    </>
  );
}

const EDGES = ["M100 62 C140 62 120 130 160 130", "M100 62 C140 62 120 210 160 210"];
const RULE_EDGE = "M230 130 C250 130 240 170 250 170";

function GraniteSketch() {
  const dotsId = `dots-${useId().replace(/:/g, "")}`;
  return (
    <>
      <defs>
        <pattern id={dotsId} width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="#C9C6BE" />
        </pattern>
      </defs>
      <rect width="260" height="300" fill={`url(#${dotsId})`} />
      <g fill="none" stroke={C.ink} strokeWidth="1.5">
        {EDGES.map((d) => (
          <path key={d} d={d} />
        ))}
        <path d={RULE_EDGE} stroke={C.blue} />
      </g>
      <g fontSize="7.5">
        <rect x="20" y="44" width="80" height="36" rx="4" fill={C.ink} />
        <text x="28" y="60" fill="#8C8A83">TRIGGER</text>
        <text x="28" y="72" fill="#fff">Form submit</text>
        <rect x="160" y="112" width="70" height="36" rx="4" fill="#fff" stroke={C.ink} />
        <text x="168" y="128" fill={C.mute}>RULE</text>
        <text x="168" y="140" fill={C.ink}>amount &gt; 5k</text>
        <rect x="160" y="192" width="70" height="36" rx="4" fill="#fff" stroke={C.ink} />
        <text x="168" y="208" fill={C.mute}>ACTION</text>
        <text x="168" y="220" fill={C.ink}>Notify ops</text>
      </g>
      {EDGES.map((d, i) => (
        <circle key={d} r="3" fill={C.blue}>
          <animateMotion dur="2.2s" begin={`${i * 1.1}s`} repeatCount="indefinite" path={d} />
        </circle>
      ))}
      <circle r="2.5" fill={C.red}>
        <animateMotion dur="1.4s" repeatCount="indefinite" path={RULE_EDGE} />
      </circle>
      <circle cx="100" cy="62" r="3.5" fill={C.blue} />
      <circle cx="160" cy="130" r="3.5" fill={C.blue} />
      <circle cx="160" cy="210" r="3.5" fill={C.blue} />
      <rect x="260" width="140" height="300" fill={C.panel} />
      <g fontSize="7" fill={C.mute}>
        <text x="274" y="28" fill={C.ink} fontSize="8.5">Approval form</text>
        <text x="274" y="54">VENDOR</text>
        <rect x="274" y="60" width="112" height="20" rx="3" fill="#fff" />
        <text x="274" y="98">AMOUNT</text>
        <rect x="274" y="104" width="112" height="20" rx="3" fill="#fff" stroke={C.red}>
          <animate attributeName="stroke-width" values="1;2.2;1" dur="1.4s" repeatCount="indefinite" />
        </rect>
        <text x="280" y="117" fill={C.ink}>12,400</text>
        <text x="274" y="136" fill={C.red} fontSize="6">exceeds limit · SELECT max()</text>
        <text x="274" y="160">REGION</text>
        <rect x="274" y="166" width="112" height="20" rx="3" fill="#fff" />
        <rect x="274" y="250" width="112" height="24" rx="3" fill={C.ink} />
        <text x="306" y="265" fill="#fff">Submit</text>
      </g>
    </>
  );
}

function GetHiredSketch() {
  return (
    <>
      <rect x="30" y="22" width="210" height="278" fill="#fff" />
      <rect x="48" y="42" width="110" height="10" fill={C.ink} />
      <rect x="48" y="58" width="70" height="5" fill="#C9C6BE" />
      <g fill={C.faint}>
        <rect x="48" y="80" width="170" height="5" />
        <rect x="48" y="90" width="150" height="5" />
        <rect x="48" y="116" width="60" height="6" fill={C.ink} />
        <rect x="48" y="130" width="170" height="5" />
        <rect x="48" y="140" width="160" height="5" />
        <rect x="48" y="150" width="120" height="5" />
        <rect x="48" y="176" width="60" height="6" fill={C.ink} />
        <rect x="48" y="190" width="170" height="5" />
        <rect x="48" y="200" width="150" height="5" />
        <rect x="48" y="210" width="165" height="5" />
      </g>
      <rect x="44" y="137" width="0" height="11" fill={C.blue} opacity=".16">
        <animate attributeName="width" values="0;168;168;0" keyTimes="0;.3;.85;1" dur="4s" repeatCount="indefinite" />
      </rect>
      <rect x="44" y="197" width="0" height="11" fill={C.blue} opacity=".16">
        <animate attributeName="width" values="0;0;156;156;0" keyTimes="0;.25;.5;.85;1" dur="4s" repeatCount="indefinite" />
      </rect>
      <rect x="40" y="70" width="178" height="1" fill={C.blue} opacity=".5">
        <animate attributeName="y" values="70;250;70" dur="4s" repeatCount="indefinite" />
      </rect>
      <path d="M212 142 L262 120" stroke={C.blue} />
      <g fontSize="7">
        <rect x="262" y="96" width="120" height="58" rx="4" fill={C.ink} />
        <text x="270" y="112" fill="#8C8A83">SUGGESTED EDIT</text>
        <text x="270" y="126" fill="#fff">"Led frontend for an</text>
        <text x="270" y="138" fill="#fff">AI video editor"</text>
        <text x="272" y="22" fill={C.mute}>JD MATCH</text>
        <text x="268" y="66" fill={C.ink} fontWeight="700" fontSize="40" letterSpacing="-3">86%</text>
        <rect x="272" y="76" width="110" height="3" fill={C.faint} />
        <rect x="272" y="76" width="95" height="3" fill={C.blue}>
          <animate attributeName="width" values="40;95;95;40" keyTimes="0;.5;.9;1" dur="4s" repeatCount="indefinite" />
        </rect>
        <text x="272" y="182" fill={C.mute}>MISSING KEYWORDS</text>
        <rect x="272" y="190" width="52" height="16" rx="8" fill="none" stroke={C.ink} />
        <text x="279" y="201" fill={C.ink}>GraphQL</text>
        <rect x="328" y="190" width="38" height="16" rx="8" fill="none" stroke={C.ink} />
        <text x="336" y="201" fill={C.ink}>a11y</text>
      </g>
    </>
  );
}

const SKETCHES = { vfxai: VfxSketch, granitestack: GraniteSketch, gethired: GetHiredSketch };

function ProjectSketch({ id, className = "" }) {
  const Sketch = SKETCHES[id];
  if (!Sketch) return null;
  return (
    <svg
      viewBox="0 0 400 300"
      xmlns="http://www.w3.org/2000/svg"
      fontFamily={FONT}
      className={`block h-full w-full ${className}`}
      aria-hidden="true"
    >
      <rect width="400" height="300" fill={C.paper} />
      <Sketch />
    </svg>
  );
}

export default memo(ProjectSketch);
