import { useSyncExternalStore } from "react";
import {
  cookSessionKey,
  keepCookServings,
  readCookSession,
  sessionServings,
} from "@atlas-gourmand/site";

/*
 * The servings the reader sets on a recipe, kept on the device in the recipe's cooking session
 * (`atlas-gourmand:cook:<id>`, `@atlas-gourmand/site`'s `cookSession.ts`) rather than in the
 * journal: where the cook stands in a recipe on this device is no part of what M06 merges into an
 * account. The recipe page reads and writes them; the cooking mode reads the session itself and
 * opens on them — the count set last, on the page or in the mode, wins over the recipe's own —,
 * from a bookmark or after a reload too. Read once the page has hydrated, never during the
 * prerender: the HTML is drawn with the recipe's own count.
 */

const listeners = new Set<() => void>();

/**
 * What a page set that the device refused to keep (private browsing), by recipe: it holds for as
 * long as the page, and wins over what the device keeps.
 */
const unkept = new Map<string, number>();

const notify = () => {
  for (const listener of listeners) listener();
};

/** Another tab of the site cooks the same recipe: the servings it sets show here too. */
function onStorage(event: StorageEvent) {
  if (event.key === null || event.key.startsWith(cookSessionKey(""))) notify();
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

/**
 * The servings kept for a recipe — none when the device keeps none. Read from the device each
 * time, never remembered: the cooking mode writes the same session without telling this module.
 */
export const keptServings = (id: string): number | undefined =>
  unkept.get(id) ?? sessionServings(readCookSession(id));

/** Sets a recipe's servings and keeps them in its session; refused, they hold for the page. */
export function setServings(id: string, servings: number): void {
  if (keepCookServings(id, servings)) unkept.delete(id);
  else unkept.set(id, servings);
  notify();
}

/**
 * A recipe's servings — its own count (`base`) until the page has hydrated, or while nothing is
 * kept — and what sets them.
 */
export function useServings(id: string, base: number): [number, (servings: number) => void] {
  const servings = useSyncExternalStore(
    subscribe,
    () => keptServings(id) ?? base,
    () => base,
  );
  return [servings, (n) => setServings(id, n)];
}
