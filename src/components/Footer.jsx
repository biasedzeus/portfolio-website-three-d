import useHashNavigation from "../hooks/useHashNavigation";

export default function Footer() {
  const goTo = useHashNavigation();

  return (
    <footer className="wrap flex flex-wrap items-center justify-between gap-4 py-7 text-mute">
      <span>© {new Date().getFullYear()} Bhanu Singh</span>
      <a href="/" onClick={goTo("#top")} className="text-link flex min-h-[44px] items-center hover:text-ink">
        Back to sunrise
      </a>
    </footer>
  );
}
