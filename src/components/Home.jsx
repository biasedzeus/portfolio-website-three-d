import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useSmoothScroll } from "../lib/smoothScroll";
import Film from "./home/Film";
import Projects from "./home/Projects";
import Engineering from "./home/Engineering";
import About from "./home/About";
import Contact from "./home/Contact";

export default function Home() {
  const { hash } = useLocation();
  const { scrollTo } = useSmoothScroll();

  // Arriving from another route via "/#section": scroll once the page has painted.
  useEffect(() => {
    if (!hash) return undefined;
    const id = requestAnimationFrame(() => scrollTo(hash, { immediate: true }));
    return () => cancelAnimationFrame(id);
  }, [hash, scrollTo]);

  return (
    <main>
      <Film />
      <Projects />
      <Engineering />
      <About />
      <Contact />
    </main>
  );
}
