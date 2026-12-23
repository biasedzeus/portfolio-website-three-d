import { EMAIL, SOCIAL_LINKS } from "../../data/profile";
import useCopyEmail from "../../hooks/useCopyEmail";
import Reveal from "../ui/Reveal";

export default function Contact() {
  const { copied, copy } = useCopyEmail();
  const copyOrWrite = async () => {
    if (!(await copy())) window.location.href = `mailto:${EMAIL}`;
  };

  return (
    <section id="contact" className="bg-paper-2">
      <div className="wrap py-[clamp(80px,10vw,160px)]">
        <Reveal as="h2" className="type-wide text-[clamp(44px,10vw,160px)]">
          Say hello
        </Reveal>
        <Reveal className="mt-6">
          <p className="max-w-[48ch] text-lg leading-relaxed text-ink-2">
            I'm open to senior full stack roles and freelance projects.
          </p>
          <p className="mt-8 break-words text-[clamp(19px,2.6vw,36px)] font-semibold">
            <a href={`mailto:${EMAIL}`} className="text-link">
              {EMAIL}
            </a>
          </p>
          <div className="mt-8 flex flex-wrap gap-2.5">
            <button type="button" onClick={copyOrWrite} className="button button-main">
              <span aria-live="polite">{copied ? "Copied" : "Copy email"}</span>
            </button>
            {SOCIAL_LINKS.map((link) => (
              <a
                key={link.name}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="button button-quiet"
              >
                {link.name}
              </a>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
