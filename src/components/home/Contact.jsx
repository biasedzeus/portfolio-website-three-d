import { useEffect, useRef, useState } from "react";
import { EMAIL, SOCIAL_LINKS } from "../../data/profile";
import Reveal from "../ui/Reveal";

/** Copies the address; falls back to opening the mail client if the clipboard is unavailable. */
function useCopyEmail() {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return { copied, copy };
}

export default function Contact() {
  const { copied, copy } = useCopyEmail();

  return (
    <section id="contact" data-thread-end className="bg-band text-band-ink">
      <div className="wrap pt-[clamp(100px,13vw,200px)]">
        <Reveal as="p" className="label !text-band-mute">
          Open to senior full stack roles and freelance projects
        </Reveal>
        <Reveal
          as="h2"
          className="mt-5 type-cond text-[clamp(60px,12vw,230px)] leading-[0.8]"
        >
          Get in
          <br />
          <em className="type-em text-band-mute">touch.</em>
        </Reveal>

        <div className="mt-[clamp(56px,7vw,104px)] grid grid-cols-1 items-end gap-10 md:grid-cols-12">
          <Reveal className="md:col-span-7">
            <button
              type="button"
              onClick={copy}
              className="group inline-flex max-w-full items-center gap-4 border-b border-band-line pb-2.5 text-left text-[clamp(17px,2.6vw,40px)] type-display transition-colors hover:border-band-ink"
            >
              <span className="truncate">{EMAIL}</span>
              <span className="grid h-[clamp(36px,3.4vw,56px)] w-[clamp(36px,3.4vw,56px)] shrink-0 place-items-center rounded-full border border-band-line transition-[transform,background-color,color] duration-500 ease-out-soft group-hover:-rotate-45 group-hover:bg-band-ink group-hover:text-band">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                  <path d="M3 9h12M10 4l5 5-5 5" stroke="currentColor" strokeWidth="1.4" />
                </svg>
              </span>
              <span aria-live="polite" className="hidden text-[13px] text-band-mute sm:inline">
                {copied ? "Copied" : ""}
              </span>
            </button>
          </Reveal>

          <Reveal as="ul" delay={80} className="border-b border-band-line text-[15px] md:col-span-4 md:col-start-9">
            {SOCIAL_LINKS.map((link) => (
              <li key={link.name} className="border-t border-band-line">
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex justify-between py-3 text-band-ink/75 transition-[color,padding] duration-500 ease-out-soft hover:pl-2 hover:text-band-ink"
                >
                  {link.name} <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
