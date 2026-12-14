import type { IngredientChoice } from "@atlas-gourmand/ui";

/*
 * What the reader's journal keeps of the recipes — the stamps they earned and the choices they
 * left — in the one shape the mockup's whole journal (`JournalData`) and the real site's device
 * journal share: the site keeps these fields on the device before there is an account, and the
 * account (M06) reads them as they are. Refs, ids and ISO dates only, never a word, so a journal
 * reads the same in every language. No content and no component: the site's client bundle imports
 * it.
 */

/** A recipe stamped in the journal: the recipe, and the day it was made. */
export interface CookedStamp {
  id: string;
  /**
   * The day it was made, as an ISO date (« 2026-09-04 », `isoDate()`): the journal writes it in
   * the reader's language only when it shows it (`formatStampDate`). A stamp from an earlier visit
   * may still hold the date as French wrote it (« 4 septembre 2026 »), and is shown as it is.
   */
  date: string;
}

/** The recipes' part of the journal: the stamps, how many times, and the choices left on each. */
export interface RecipeJournal {
  /** The stamped recipes, most recent first; a recipe cooked again counts again in `cookedTimes` */
  cooked: CookedStamp[];
  /** How many times each recipe was stamped — « cuisinée 3 fois » */
  cookedTimes: Record<string, number>;
  /** The reader's choice on each recipe, by recipe id */
  choices: Record<string, IngredientChoice>;
}

/** A day as an ISO date, `YYYY-MM-DD` — in the cook's own time zone: the day they cooked. */
export function isoDate(d = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/**
 * A recipe stamped in a journal, on a day (today by default). A journal can't be un-stamped, nor
 * stamped twice from one page: a recipe it already holds leaves it as it is.
 */
export function stampJournal<J extends RecipeJournal>(journal: J, id: string, date = isoDate()): J {
  if (journal.cooked.some((c) => c.id === id)) return journal;
  return {
    ...journal,
    cooked: [{ id, date }, ...journal.cooked],
    cookedTimes: { ...journal.cookedTimes, [id]: (journal.cookedTimes[id] ?? 0) + 1 },
  };
}
