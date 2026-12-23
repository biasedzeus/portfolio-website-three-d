/** A row of buttons where one is chosen, in the colours of the tile it sits on. */
export default function Choices({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          lang={option.lang}
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className="min-h-[44px] rounded-md bg-[var(--tile-quiet)] px-4 font-semibold text-[var(--tile-quiet-ink)] transition-colors aria-pressed:bg-[var(--tile-accent)] aria-pressed:text-[var(--tile-accent-ink)]"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
