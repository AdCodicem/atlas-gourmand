import type { Unit } from "../../components/recipe/scaling";
import type { Lang, Locale } from "../i18n";

/**
 * What a language decides when the journal writes a quantity: the number, whether the count takes
 * the plural, how a name and a unit agree with it, the size word of what is sold by caliber, a
 * list. One implementation per language (`grammar/fr.ts`, `grammar/en.ts`); the pure logic
 * (`scaleQty`, the basket, the converter) asks the reader's grammar, never a language's rule.
 */
export interface Grammar {
  lang: Lang;
  /**
   * The locale whose catalog the words come from — the language itself, or the pseudo-locale (a
   * French grammar whose own words are mirrored). Pure logic that writes words as well as numbers
   * reads them through `uiT(grammar.locale)`.
   */
  locale: Locale;
  /** The `Intl` locale its numbers and dates are written in */
  intl: string;
  /** Whether a count takes the plural: 1.5 stays singular in French, not in English */
  isPlural(count: number): boolean;
  /**
   * A foodstuff's name agreed to the count — the language's rule, word by word where it applies;
   * `override` (the catalog's `plural`) wins for what the rule would get wrong.
   */
  pluralName(name: string, count: number, override?: string): string;
  /**
   * The size word that makes up a rounding gap for what is sold by caliber, agreed to the count:
   * « gros », « petites » — "large", "small". `feminine` only matters where the language has genders.
   */
  caliber(larger: boolean, count: number, feminine: boolean): string;
  /** A unit of measure as the page writes it, agreed to the count: « c. à s. », « bottes » — "tbsp", "bunches" */
  unitLabel(unit: Unit, count: number): string;
  /** A decimal number, rounded to `digits` decimals at most: « 1,5 » — "1.5" */
  decimal(value: number, digits?: number): string;
  /** A list read as a sentence: « a, b et c » — "a, b, and c" */
  list(items: string[]): string;
}
