import useHashNavigation from "../hooks/useHashNavigation";

export default function Footer() {
  const goTo = useHashNavigation();

  return (
    <footer className="bg-band text-band-mute">
      <div className="wrap flex flex-wrap justify-between gap-4 pb-7 pt-[clamp(100px,12vw,180px)] font-mono text-[11.5px] uppercase tracking-[0.04em]">
        <span>© {new Date().getFullYear()} Bhanu Singh</span>
        <a href="/" onClick={goTo("#top")} className="transition-colors hover:text-band-ink">
          Back to top ↑
        </a>
      </div>
    </footer>
  );
}
