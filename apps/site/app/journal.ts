import { useCallback, useSyncExternalStore } from "react";
import type { IngredientChoice } from "@atlas-gourmand/ui";
import {
  applyJournalOp,
  emptyJournal,
  reviveJournal as reviveWhole,
  type CookedStamp,
  type History,
  type JournalData,
  type Prefs,
} from "@atlas-gourmand/site";

/*
 * The reader's journal, as the device keeps it without an account (M06): the stamps and how many
 * times, the favorites, the choice left on each recipe, the preferences, the history the labels
 * are computed from and the labels already seen — `JournalData`, the shape the account keeps too.
 * Read once the page has hydrated, never during the prerender: the HTML is the same for every
 * reader, and the page then follows its own reader's journal. A journal M03 to M05 wrote (`cooked`,
 * `cookedTimes` and `choices` alone) revives with every other field at its default.
 *
 * The display is not kept here: it stays in its own key (`atlas-gourmand:display`, `display.ts`),
 * the one the head's script reads before the first paint — the journal's `display` is that key.
 */

/**
 * Where the device keeps it: a JSON object of `JournalData`'s fields but `display`. A field it
 * holds besides (written by a later version) is kept as it is when the journal is written back.
 */
export const JOURNAL_KEY = "atlas-gourmand:journal";

/** A journal with nothing in it: what the prerender knows of every reader. */
export const EMPTY_JOURNAL: JournalData = emptyJournal();

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isStamp = (value: unknown): value is CookedStamp =>
  isObject(value) && typeof value.id === "string" && typeof value.date === "string";

const isChoice = (value: unknown): value is IngredientChoice =>
  isObject(value) && isObject(value.picks) && isObject(value.off) && isObject(value.groupsOff);

/** The entries of an object whose value passes, as an object. */
const keep = <T>(value: unknown, passes: (v: unknown) => v is T): Record<string, T> =>
  isObject(value)
    ? (Object.fromEntries(Object.entries(value).filter(([, v]) => passes(v))) as Record<string, T>)
    : {};

const isString = (value: unknown): value is string => typeof value === "string";

/**
 * A journal read back from the device, written by an earlier version or by hand: what it can't
 * read of the recipes' fields and the lists is left out, a field it can't read at all starts at its
 * default, and what it doesn't know is kept.
 */
export function reviveJournal(stored: unknown): JournalData {
  const raw = isObject(stored) ? stored : {};
  const { display, ...rest } = reviveWhole(raw);
  void display; // the display's own key holds it
  return {
    ...rest,
    display: EMPTY_JOURNAL.display,
    cooked: Array.isArray(raw.cooked) ? raw.cooked.filter(isStamp) : [],
    cookedTimes: keep(raw.cookedTimes, (n): n is number => typeof n === "number"),
    choices: keep(raw.choices, isChoice),
    favorites: Array.isArray(raw.favorites) ? raw.favorites.filter(isString) : [],
    seenLabels: Array.isArray(raw.seenLabels) ? raw.seenLabels.filter(isString) : [],
  };
}

const listeners = new Set<() => void>();
/** What the device holds under the key, whole — what a write keeps beside the journal's fields. */
let stored: Json = {};
/** The journal shown, read once from the device, then kept here. */
let kept: JournalData | undefined;

/** Reads the device; private browsing, or a value no JSON, reads as an empty journal. */
function read(): JournalData {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(JOURNAL_KEY) ?? "null");
    stored = isObject(value) ? value : {};
  } catch {
    stored = {};
  }
  return reviveJournal(stored);
}

const notify = () => {
  for (const listener of listeners) listener();
};

/** Another tab of the site writes the same journal: what it stamps shows here too. */
function onStorage(event: StorageEvent) {
  if (event.key !== JOURNAL_KEY && event.key !== null) return;
  kept = read();
  notify();
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

const getSnapshot = () => (kept ??= read());
// The prerender knows nothing of the device: the page is drawn with an empty journal, and reads
// its reader's once hydrated.
const getServerSnapshot = () => EMPTY_JOURNAL;

/**
 * Changes the journal, shows the change and keeps it on the device; storage refused (private
 * browsing), the change holds for this page only.
 */
export function updateJournal(change: (journal: JournalData) => JournalData): void {
  const before = getSnapshot();
  const after = change(before);
  if (after === before) return;
  kept = after;
  // The display lives in its own key: the journal written back never carries it.
  const { display, ...fields } = after;
  void display;
  try {
    localStorage.setItem(JOURNAL_KEY, JSON.stringify({ ...stored, ...fields }));
  } catch {
    // Storage refused: the journal holds until the page is left.
  }
  notify();
}

/** The device's journal — empty until the page has hydrated — and what changes it. */
export function useDeviceJournal(): [JournalData, typeof updateJournal] {
  return [useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot), updateJournal];
}

/** Keeps a recipe as a favorite — the most recent first — or lets it go. */
export function toggleFavorite(id: string): void {
  updateJournal((j) =>
    applyJournalOp(j, { kind: "favorite", recipe: id, kept: !j.favorites.includes(id) }),
  );
}

/** What gives a recipe card its bookmark, from the device's journal: `{...favoriteOf(id)}`. */
export function useFavoriteOf(): (id: string) => { favorite: boolean; onFavorite: () => void } {
  const [journal] = useDeviceJournal();
  return useCallback(
    (id: string) => ({
      favorite: journal.favorites.includes(id),
      onFavorite: () => toggleFavorite(id),
    }),
    [journal],
  );
}

const noSubscription = () => () => {};

/**
 * The reader's preferences, once the page has hydrated — `undefined` in the prerender and the render
 * that hydrates it: a prerendered page is the journal's recipe as written, for every reader, and
 * follows its own reader's preferences only then.
 */
export function useReaderPrefs(): Prefs | undefined {
  const [journal] = useDeviceJournal();
  const hydrated = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
  return hydrated ? journal.prefs : undefined;
}

/** Records in the history what happened, the first time only: what the labels are computed from. */
export function recordHistory(change: (history: History) => History): void {
  updateJournal((j) => {
    const history = change(j.history);
    return history === j.history ? j : { ...j, history };
  });
}
