import { EMAIL } from "../data/profile";
import useCopyEmail from "../hooks/useCopyEmail";

/**
 * Stays in the corner on every page. It opens an email, and copies the address
 * too, for people whose browser has no mail app to open.
 */
export default function ContactButton() {
  const { copied, copy } = useCopyEmail();

  return (
    <a
      href={`mailto:${EMAIL}`}
      onClick={copy}
      className="button button-main fixed right-[var(--gutter)] top-3.5 z-[60] !min-h-[44px] !px-4 shadow-[0_6px_20px_rgb(0_0_0/0.35)] print:hidden"
    >
      {/* Both labels share one cell, so the button never changes width. */}
      <span className="grid justify-items-center" aria-live="polite">
        <span className={`col-start-1 row-start-1 ${copied ? "invisible" : ""}`}>Contact me</span>
        <span className={`col-start-1 row-start-1 ${copied ? "" : "invisible"}`}>Email copied</span>
      </span>
    </a>
  );
}
