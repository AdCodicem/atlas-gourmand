import { useEffect, useState } from "react";

/**
 * Whether a media query matches, kept in sync. Screens use it for the layout
 * decisions a container query can't take — the components themselves never
 * read the viewport.
 */
export function useMedia(query: string): boolean {
  const [match, setMatch] = useState(() =>
    typeof matchMedia === "undefined" ? false : matchMedia(query).matches,
  );
  useEffect(() => {
    if (typeof matchMedia === "undefined") return;
    const list = matchMedia(query);
    const onChange = () => setMatch(list.matches);
    onChange();
    list.addEventListener("change", onChange);
    return () => list.removeEventListener("change", onChange);
  }, [query]);
  return match;
}
