import { useState } from "react";
import Choices from "../Choices";
import useAutoplay from "../useAutoplay";

const ITEMS = [
  {
    question: "How long do refunds take?",
    answer: "Five working days after the return arrives.",
    passage: "Refunds are paid within five working days of the return reaching our warehouse.",
  },
  {
    question: "Who pays for shipping?",
    answer: "The buyer, unless the item arrived damaged.",
    passage: "Return shipping is paid by the buyer, except where the item arrived damaged.",
  },
  {
    question: "Can I swap sizes?",
    answer: "Yes, once, within 30 days.",
    passage: "A size may be exchanged once, within 30 days of delivery.",
  },
];
const QUESTIONS = ITEMS.map((item, i) => ({ value: i, label: item.question }));

/** Lumen: ask a question and the passage behind the answer lights up. Asks by itself until someone does. */
export default function CitedAnswer() {
  const [asked, setAsked] = useState(0);
  const { ref, stop, stopped } = useAutoplay(() => setAsked((now) => (now + 1) % ITEMS.length), 3400);
  return (
    <div ref={ref}>
      <Choices
        label="Ask the document"
        options={QUESTIONS}
        value={asked}
        onChange={(next) => {
          stop();
          setAsked(next);
        }}
      />
      {/* The answers share one cell, so a longer one never moves the page. */}
      <div aria-live={stopped ? "polite" : "off"} className="mt-5 grid text-[22px] font-semibold leading-snug">
        {ITEMS.map((item, i) => (
          <p key={item.answer} className={`col-start-1 row-start-1 ${i === asked ? "answer-in" : "invisible"}`}>
            {item.answer}
          </p>
        ))}
      </div>
      <div className="mt-5 space-y-3 leading-relaxed text-[var(--tile-ink-2)]">
        {ITEMS.map((item, i) => (
          <p key={item.passage}>
            {i === asked ? <mark className="cited py-0.5 text-inherit">{item.passage}</mark> : item.passage}
          </p>
        ))}
      </div>
    </div>
  );
}
