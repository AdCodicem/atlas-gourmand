import { useCallback, useSyncExternalStore } from "react";

/**
 * Whether a media query matches, kept in sync. Screens use it for the layout
 * decisions a container query can't take — the components themselves never
 * read the viewport.
 *
 * A page built ahead of time has no viewport: it is rendered as if the query didn't match, and
 * hydrated so too before it follows the browser — no mismatch. Where there is no `matchMedia`
 * at all, it never matches.
 */
export function useMedia(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (typeof matchMedia === "undefined") return () => {};
      const list = matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => typeof matchMedia !== "undefined" && matchMedia(query).matches,
    () => false,
  );
}
