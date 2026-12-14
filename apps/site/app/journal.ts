import { useSyncExternalStore } from "react";
import type { IngredientChoice } from "@atlas-gourmand/ui";
import type { CookedStamp, RecipeJournal } from "@atlas-gourmand/site";

/*
 * The reader's journal, as the device keeps it before there is an account: the recipes stamped,
 * how many times, and the choice left on each — the fields of the mockup's journal
 * (`RecipeJournal`, the shape `JournalData` extends), which M06 merges into the account at
 * sign-in, reading this key as it reads `atlas-gourmand:display`. Read once the page has hydrated,
 * never during the prerender: the HTML is the same for every reader, and the page then follows
 * its own reader's journal.
 */

/**
 * Where the device keeps it: a JSON object holding `cooked`, `cookedTimes` and `choices`. A field
 * it holds besides (written by a later version) is kept as it is when the journal is written back.
 */
export const JOURNAL_KEY = "atlas-gourmand:journal";

/** A journal with nothing in it: what the prerender knows of every reader. */
export const EMPTY_JOURNAL: RecipeJournal = { cooked: [], cookedTimes: {}, choices: {} };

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

/**
 * A journal read back from the device, written by an earlier version or by hand: what it can't
 * read of a field is left out, and a field it can't read at all starts empty.
 */
export function reviveJournal(stored: unknown): RecipeJournal {
  const raw = isObject(stored) ? stored : {};
  return {
    cooked: Array.isArray(raw.cooked) ? raw.cooked.filter(isStamp) : [],
    cookedTimes: keep(raw.cookedTimes, (n): n is number => typeof n === "number"),
    choices: keep(raw.choices, isChoice),
  };
}

const listeners = new Set<() => void>();
/** What the device holds under the key, whole — what a write keeps beside the journal's fields. */
let stored: Json = {};
/** The journal shown, read once from the device, then kept here. */
let kept: RecipeJournal | undefined;

/** Reads the device; private browsing, or a value no JSON, reads as an empty journal. */
function read(): RecipeJournal {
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
export function updateJournal(change: (journal: RecipeJournal) => RecipeJournal): void {
  const before = getSnapshot();
  const after = change(before);
  if (after === before) return;
  kept = after;
  try {
    localStorage.setItem(JOURNAL_KEY, JSON.stringify({ ...stored, ...after }));
  } catch {
    // Storage refused: the journal holds until the page is left.
  }
  notify();
}

/** The device's journal — empty until the page has hydrated — and what changes it. */
export function useDeviceJournal(): [RecipeJournal, typeof updateJournal] {
  return [useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot), updateJournal];
}
