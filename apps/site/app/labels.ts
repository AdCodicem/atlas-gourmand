import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import { useRouteLoaderData } from "react-router";
import {
  earnedLabels,
  labelStates,
  type EarnedLabel,
  type JournalData,
  type LabelState,
} from "@atlas-gourmand/site";
import type { LabelEntry } from "@atlas-gourmand/site/content";
import type { JournalLabels } from "./content.server";
import { useJournal, useSession, writeJournal } from "./journal";

/*
 * The luggage labels on the site: computed from the device's journal once hydrated (`labelStates`,
 * over the facts every page carries — the root's loader), never stored. The header's icon wears a
 * dot for one not seen yet; one earned during the visit sticks at the foot of the page; the
 * journal's pages mark them seen.
 */

const noop = () => () => {};

/** Every page's labels — their words and what their rules read —, as the root's loader hands them. */
export function useLabelData(): JournalLabels | undefined {
  return (useRouteLoaderData("root") as { labels?: JournalLabels } | undefined)?.labels;
}

/** The labels a journal has earned, by their rules: what a merge counts. */
export function useLabelsOf(): (journal: JournalData) => string[] {
  const data = useLabelData();
  return useCallback(
    (journal: JournalData) =>
      data ? earnedLabels(labelStates(journal, data.facts)).map((l) => l.id) : [],
    [data],
  );
}

/** The labels' states over the device's journal: none earned until the page has hydrated. */
export function useLabelStates(): { states: LabelState[]; earned: EarnedLabel[]; unseen: number } {
  const data = useLabelData();
  const [journal] = useJournal();
  return useMemo(() => {
    const states = data ? labelStates(journal, data.facts) : [];
    const earned = earnedLabels(states);
    const unseen = earned.filter((l) => !journal.seenLabels.includes(l.id)).length;
    return { states, earned, unseen };
  }, [data, journal]);
}

/** The labels the journal held when the page arrived, then each one shown since. */
let known: Set<string> | undefined;
/** The journal `known` was read from: the session's count of journals handed whole. */
let knownAt = 0;

/** The label sticking at the foot of the page, if any — kept outside React, like `known`. */
let toast: string | undefined;
const toastListeners = new Set<() => void>();
const setToast = (id: string | undefined) => {
  toast = id;
  for (const listener of toastListeners) listener();
};
const subscribeToast = (listener: () => void) => {
  toastListeners.add(listener);
  return () => toastListeners.delete(listener);
};

/**
 * The label earned during the visit, to stick at the foot of the page — never one the journal
 * already held when the page arrived (a reload), nor one already shown. Kept outside React: a
 * frame drawn anew (back from the cooking mode, which has none) still knows what it showed.
 */
export function useLabelToast(): [LabelEntry | undefined, () => void] {
  const data = useLabelData();
  const { earned } = useLabelStates();
  const hydrated = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const shown = useSyncExternalStore(
    subscribeToast,
    () => toast,
    () => undefined,
  );
  // A journal the API hands whole (a sign-in, a refresh, a sign-out) brings what it brings: no
  // label sticks for it.
  const { replaced } = useSession();
  useEffect(() => {
    if (!hydrated) return;
    const ids = earned.map((l) => l.id);
    if (!known || knownAt !== replaced) {
      known = new Set(ids);
      knownAt = replaced;
      return;
    }
    const fresh = ids.find((id) => !known!.has(id));
    ids.forEach((id) => known!.add(id));
    if (fresh) setToast(fresh);
  }, [hydrated, earned, replaced]);
  const label = shown ? data?.labels.find((l) => l.id === shown) : undefined;
  return [label, () => setToast(undefined)];
}

/** A journal's page shows the labels: once there, the ones earned are seen. */
export function useMarkLabelsSeen() {
  const { earned, unseen } = useLabelStates();
  useEffect(() => {
    if (unseen === 0) return;
    const ids = earned.map((l) => l.id);
    writeJournal({ kind: "seenLabels", labels: ids });
  }, [earned, unseen]);
}
