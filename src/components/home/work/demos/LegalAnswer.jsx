import { useState } from "react";
import { useInView } from "react-intersection-observer";
import Choices from "../Choices";

const ANSWERS = {
  en: {
    question: "The shop sold me a faulty phone and won't refund it. What can I do?",
    answer: "You can file a complaint with the District Consumer Commission. Keep the bill and write to the shop first.",
    section: "Section 35, Consumer Protection Act 2019",
    invented: "Section 412B",
    dropped: "removed, it isn't in the Act",
  },
  hi: {
    question: "दुकान ने ख़राब फ़ोन बेचा और पैसे वापस नहीं कर रही। मैं क्या करूँ?",
    answer: "आप ज़िला उपभोक्ता आयोग में शिकायत कर सकते हैं। बिल संभालकर रखें और पहले दुकान को लिखित में बताएँ।",
    section: "धारा 35, उपभोक्ता संरक्षण अधिनियम 2019",
    invented: "धारा 412B",
    dropped: "हटाई गई, यह अधिनियम में नहीं है",
  },
};
const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "hi", label: "हिन्दी", lang: "hi" },
];

/** NyayaSetu: one answer in two languages, with an invented section caught. */
export default function LegalAnswer() {
  const [language, setLanguage] = useState("en");
  const [ref, inView] = useInView({ threshold: 0.6, triggerOnce: true });
  const text = ANSWERS[language];
  return (
    <div ref={ref}>
      <Choices label="Answer language" options={LANGUAGES} value={language} onChange={setLanguage} />
      <div lang={language} aria-live="polite" className="mt-6 lg:min-h-[270px]">
        <p className="max-w-[24ch] text-balance text-[clamp(22px,2vw,28px)] font-semibold leading-snug">{text.question}</p>
        <p className="mt-5 max-w-[56ch] text-lg leading-relaxed text-[var(--tile-ink-2)]">{text.answer}</p>
        <p className="mt-5 text-[17px] font-semibold text-[var(--tile-accent)]">{text.section}</p>
        {/* The invented section is there for a moment, then gets struck out. */}
        <p key={language} className={`mt-2 text-[17px] text-[var(--tile-ink-2)] ${inView ? "is-checked" : ""}`}>
          <s className="struck">{text.invented}</s> <span className="verdict">{text.dropped}</span>
        </p>
      </div>
    </div>
  );
}
