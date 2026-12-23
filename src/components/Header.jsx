import { Link } from "react-router-dom";
import { NAV_LINKS, SOCIAL_LINKS } from "../data/profile";
import useHashNavigation from "../hooks/useHashNavigation";

const linkClass = "text-link flex min-h-[44px] items-center";

export default function Header() {
  const goTo = useHashNavigation();

  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-50 flex items-center justify-between px-[var(--gutter)] py-3.5 font-semibold">
      <a href="/" onClick={goTo("#top")} className="pointer-events-auto flex min-h-[44px] items-center">
        Bhanu Singh
      </a>
      <nav aria-label="Main" className="pointer-events-auto mr-[146px] sm:mr-[204px]">
        {/* The music and contact buttons sit in the corner. Phones only have room for the resume beside it. */}
        <ul className="flex gap-4 sm:gap-6">
          {NAV_LINKS.map((link) => (
            <li key={link.hash} className="hidden sm:block">
              <a href={`/${link.hash}`} onClick={goTo(link.hash)} className={linkClass}>
                {link.name}
              </a>
            </li>
          ))}
          <li>
            <Link to="/resume" className={linkClass}>
              Resume
            </Link>
          </li>
          {SOCIAL_LINKS.filter((link) => link.name !== "AngelList").map((link) => (
            <li key={link.name} className="hidden md:block">
              <a href={link.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                {link.name}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
