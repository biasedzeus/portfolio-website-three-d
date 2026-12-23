import { useRef, useState } from "react";
import useAutoplay from "../useAutoplay";

const COLUMNS = [
  { sql: "name text not null,", label: "Name (required)", type: "text" },
  { sql: "email text unique,", label: "Email", type: "email", placeholder: "name@company.com" },
  { sql: "start_date date,", label: "Start date", type: "date" },
  { sql: "team text,", label: "Team", type: "text" },
  { sql: "salary integer", label: "Salary", type: "number" },
];
const firstColumns = (count) => COLUMNS.slice(0, count).map(({ sql }) => sql);

// How many columns are on at each beat: build the form once, then keep changing the end of it.
const BUILD = [1, 2, 3, 4, 5];
const LOOP = [5, 5, 4, 3, 3, 4, 5];

/** GraniteStack: tick a column and the form gains the matching field. Builds itself until someone steps in. */
export default function SchemaForm() {
  const beat = useRef(0);
  const [on, setOn] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? firstColumns(4) : []
  );
  const { ref, stop } = useAutoplay(() => {
    const i = beat.current++;
    setOn(firstColumns(BUILD[i] ?? LOOP[(i - BUILD.length) % LOOP.length]));
  }, 850);
  const toggle = (sql) => setOn((now) => (now.includes(sql) ? now.filter((s) => s !== sql) : [...now, sql]));

  return (
    <div ref={ref} onPointerDown={stop} onFocus={stop} className="grid gap-8 sm:grid-cols-2">
      <fieldset className="min-w-0">
        <legend className="mb-2 text-[17px] font-semibold">Switch columns on and off</legend>
        <p className="schema">create table employee (</p>
        {COLUMNS.map(({ sql }) => (
          <label
            key={sql}
            className="schema flex min-h-[44px] cursor-pointer items-center gap-3 text-[var(--tile-ink-2)] has-[:checked]:text-[var(--tile-ink)]"
          >
            <input
              type="checkbox"
              checked={on.includes(sql)}
              onChange={() => toggle(sql)}
              className="h-5 w-5 flex-none [color-scheme:light] accent-[var(--tile-accent)]"
            />
            <span className={`marker marker-green ${on.includes(sql) ? "is-marked" : ""}`}>{sql}</span>
          </label>
        ))}
        <p className="schema">);</p>
      </fieldset>
      <div role="group" aria-label="The form it makes" className="min-h-[412px] rounded-md bg-white px-5 pb-5 pt-2">
        {COLUMNS.map(({ sql, label, type, placeholder }) => (
          <div key={sql} className={`field ${on.includes(sql) ? "is-on" : ""}`}>
            <label className="block min-h-0 overflow-hidden px-1 pb-1 font-semibold">
              <span className="block pt-2">{label}</span>
              <input
                type={type}
                placeholder={placeholder}
                autoComplete="off"
                className="mt-1 block h-9 w-full min-w-0 rounded-md border border-[#8B948C] bg-white px-2.5 font-normal text-[var(--tile-ink)] [color-scheme:light] placeholder:text-[#5C665E]"
              />
            </label>
          </div>
        ))}
      </div>
    </div>
  );
}
