import type { LabelStructure } from "./labels";

/*
 * The luggage labels' words in a language (`<lang>/labels.ts`), laid over their structures.
 */

/** One label's words. */
export interface LabelText {
  /** Its name — written beside it, never on it */
  title: string;
  /** What it takes, in the reader's « tu » (« Tamponne ta première recette. ») */
  cond: string;
  /** What was done — the toast's line once it is earned */
  done: string;
  /** Its public page's lede, the same for every reader */
  lede: string;
  /** A secret label's hint, shown instead of its condition until it is earned */
  hint?: string;
}

/** The labels' words in one language, by label id. */
export type LabelTexts = Record<string, LabelText>;

/** A label in a language: its structure and its words. */
export type Label = LabelStructure & LabelText;

/** The labels in a language, in the catalog's order: a missing word or a stray one is an error. */
export function dressLabels(structures: readonly LabelStructure[], texts: LabelTexts): Label[] {
  for (const id of Object.keys(texts))
    if (!structures.some((l) => l.id === id)) throw new Error(`Words for no label "${id}"`);
  return structures.map((l) => {
    const t = texts[l.id];
    if (!t) throw new Error(`No words for the label "${l.id}"`);
    if (l.secret && !t.hint) throw new Error(`The secret label "${l.id}" has no hint`);
    return { ...l, ...t };
  });
}
