import { useCallback, useSyncExternalStore } from "react";
import {
  applyJournalOp,
  type History,
  type JournalData,
  type JournalOp,
  type Prefs,
} from "@atlas-gourmand/site";
import { getDevice, getServerJournal, subscribeDevice, updateDevice } from "./device";
import { getServerSession, getSession, subscribeSession, writeAccount } from "./session";

export { EMPTY_JOURNAL, JOURNAL_KEY, reviveJournal } from "./device";

/*
 * The reader's journal in force (M06): the account's, signed in — its copy, then the API's —, the
 * device's otherwise. Read once the page has hydrated, never during the prerender: the HTML is the
 * same for every reader. Every change is one write (`JournalOp`), applied where the journal lives.
 */

const subscribe = (listener: () => void) => {
  const off = [subscribeDevice(listener), subscribeSession(listener)];
  return () => off.forEach((f) => f());
};
const getSnapshot = (): JournalData => getSession().journal ?? getDevice();

/** The journal in force now — for a handler that writes from what is there. */
export const currentJournal = getSnapshot;

/**
 * One change to the journal in force: the account's (sent to the API), or the device's — signed in
 * too, until the API has answered the account's: the merge that waits brings it.
 */
export function writeJournal(op: JournalOp): void {
  if (getSession().journal) writeAccount(op);
  else updateDevice((j) => applyJournalOp(j, op));
}

/** The journal in force — empty until the page has hydrated — and what writes to it. */
export function useJournal(): [JournalData, typeof writeJournal] {
  return [useSyncExternalStore(subscribe, getSnapshot, getServerJournal), writeJournal];
}

/** The session — signed out in the prerender. */
export function useSession() {
  return useSyncExternalStore(subscribeSession, getSession, getServerSession);
}

/** Keeps a recipe as a favorite — the most recent first — or lets it go. */
export function toggleFavorite(id: string): void {
  writeJournal({ kind: "favorite", recipe: id, kept: !getSnapshot().favorites.includes(id) });
}

/** What gives a recipe card its bookmark, from the journal in force: `{...favoriteOf(id)}`. */
export function useFavoriteOf(): (id: string) => { favorite: boolean; onFavorite: () => void } {
  const [journal] = useJournal();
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
  const [journal] = useJournal();
  const hydrated = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
  return hydrated ? journal.prefs : undefined;
}

/**
 * Records in the history what happened, the first time only — what the labels are computed from:
 * a step already there writes nothing.
 */
export function recordHistory(step: Partial<History>): void {
  const op: JournalOp = { kind: "history", history: step };
  const before = getSnapshot();
  if (JSON.stringify(applyJournalOp(before, op).history) !== JSON.stringify(before.history))
    writeJournal(op);
}
