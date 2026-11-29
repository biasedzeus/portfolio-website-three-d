import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSmoothScroll } from "../lib/smoothScroll";

/**
 * Returns a click handler for in-page section links that works from any route:
 * on "/" it smooth-scrolls; elsewhere it routes home and lets <Home /> scroll.
 */
export default function useHashNavigation() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { scrollTo } = useSmoothScroll();

  return useCallback(
    (hash) => (event) => {
      event.preventDefault();
      if (pathname === "/") {
        if (hash === "#top") scrollTo(0);
        else scrollTo(hash);
        window.history.replaceState(null, "", hash === "#top" ? "/" : hash);
      } else {
        navigate(hash === "#top" ? "/" : `/${hash}`);
      }
    },
    [pathname, navigate, scrollTo]
  );
}
