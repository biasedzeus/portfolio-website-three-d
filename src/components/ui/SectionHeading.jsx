import Reveal from "./Reveal";

/** Large condensed section title with an optional italic word and a small right-aligned label. */
export default function SectionHeading({ title, emphasis, label }) {
  return (
    <Reveal data-thread className="mb-12 flex items-baseline justify-between gap-6 md:mb-24">
      <h2 className="type-cond text-[clamp(44px,6.4vw,112px)]">
        {title} {emphasis && <em className="type-em">{emphasis}</em>}
      </h2>
      {label && <span className="label shrink-0">{label}</span>}
    </Reveal>
  );
}
