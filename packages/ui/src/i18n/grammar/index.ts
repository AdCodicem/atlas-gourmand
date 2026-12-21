import type { Locale } from "../i18n";
import { PSEUDO, pseudoWords } from "../pseudo";
import { en } from "./en";
import { fr } from "./fr";
import type { Grammar } from "./types";

export type { ArticleForm, Gender, Grammar } from "./types";

/**
 * The pseudo-locale's grammar: French rules, French numbers, and the grammar's own words (units,
 * sizes) mirrored like the rest of the page — so a quantity shows no plain French word either.
 */
const pseudo: Grammar = {
  ...fr,
  locale: PSEUDO,
  unitLabel: (unit, count) => pseudoWords(fr.unitLabel(unit, count)),
  caliber: (larger, count, feminine) => pseudoWords(fr.caliber(larger, count, feminine)),
  of: (name) => pseudoWords(fr.of(name)),
  // The joining word mirrored too; the items come already pseudo-localized.
  list: (items) =>
    items.length < 2
      ? (items[0] ?? "")
      : `${items.slice(0, -1).join(", ")} ${pseudoWords("et")} ${items.at(-1)}`,
  norList: (items) => fr.norList(items).replace(/\bni\b/g, pseudoWords("ni")),
};

const GRAMMARS: Record<Locale, Grammar> = { fr, en, [PSEUDO]: pseudo };

/**
 * The grammar of a language — French when none is given, the journal's language. The pseudo-locale
 * reads as French with its own words mirrored.
 */
export function grammarOf(locale: Locale = "fr"): Grammar {
  return GRAMMARS[locale] ?? fr;
}
