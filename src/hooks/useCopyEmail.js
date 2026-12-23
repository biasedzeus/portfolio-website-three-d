import { useEffect, useRef, useState } from "react";
import { EMAIL } from "../data/profile";

/** `copy` puts the address on the clipboard and resolves to whether it worked; `copied` is true for a moment after. */
export default function useCopyEmail() {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      return false;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
    return true;
  };

  return { copied, copy };
}
