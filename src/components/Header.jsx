import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { NAV_LINKS } from "../data/profile";
import useTheme from "../hooks/useTheme";
import useHashNavigation from "../hooks/useHashNavigation";

/** Tracks whether the nav should be solid (scrolled) and hidden (scrolling down). */
function useNavScrollState() {
  const [state, setState] = useState({ solid: false, hidden: false });

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const goingDown = y > lastY + 2;
      const goingUp = y < lastY - 2;
      setState((prev) => {
        const next = {
          solid: y > 40,
          hidden: goingDown && y > 400 ? true : goingUp ? false : prev.hidden,
        };
        return next.solid === prev.solid && next.hidden === prev.hidden ? prev : next;
      });
      lastY = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return state;
}

function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className="grid h-[34px] w-[34px] place-items-center rounded-full border border-line text-ink transition-colors hover:border-ink"
    >
      <i
        aria-hidden="true"
        className="h-3 w-3 rounded-full border border-current transition-transform duration-700 ease-out-soft"
        style={{
          background: "linear-gradient(90deg, currentColor 50%, transparent 50%)",
          transform: isDark ? "rotate(180deg)" : "none",
        }}
      />
    </button>
  );
}

export default function Header() {
  const { solid, hidden } = useNavScrollState();
  const [menuOpen, setMenuOpen] = useState(false);
  const goTo = useHashNavigation();

  const linkClass = "link-line text-ink-2 transition-colors hover:text-ink";

  return (
    <>
      <nav
        className={`wrap fixed inset-x-0 top-0 z-50 flex items-center justify-between border-b py-5 text-sm transition-[transform,background-color,border-color] duration-500 ease-out-soft ${
          solid ? "border-line bg-paper/85 backdrop-blur-md" : "border-transparent"
        } ${hidden && !menuOpen ? "-translate-y-full" : ""}`}
      >
        <a href="/" onClick={goTo("#top")} className="type-cond text-[18px] leading-none [font-variation-settings:'wdth'_75]">
          Bhanu Singh
        </a>

        <ul className="absolute left-1/2 hidden -translate-x-1/2 gap-9 md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.hash}>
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
        </ul>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button
            type="button"
            className="text-ink-2 md:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="wrap fixed inset-0 z-40 flex flex-col justify-end bg-paper pb-12"
          >
            <ul className="space-y-2">
              {NAV_LINKS.map((link, i) => (
                <motion.li
                  key={link.hash}
                  initial={{ y: 16, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.05 * i, duration: 0.4 }}
                >
                  <a
                    href={`/${link.hash}`}
                    onClick={(e) => {
                      setMenuOpen(false);
                      goTo(link.hash)(e);
                    }}
                    className="type-cond text-6xl"
                  >
                    {link.name}
                  </a>
                </motion.li>
              ))}
              <li>
                <Link to="/resume" onClick={() => setMenuOpen(false)} className="type-cond text-6xl">
                  Resume
                </Link>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
