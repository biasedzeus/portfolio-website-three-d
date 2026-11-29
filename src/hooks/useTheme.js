import { useCallback, useEffect, useState } from "react";

/**
 * Light is always the starting theme. Dark is a per-visit choice and is
 * intentionally not persisted.
 */
export default function useTheme() {
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") root.dataset.theme = "dark";
    else delete root.dataset.theme;
  }, [theme]);

  const toggle = useCallback(() => setTheme((t) => (t === "dark" ? "light" : "dark")), []);

  return { theme, toggle };
}
