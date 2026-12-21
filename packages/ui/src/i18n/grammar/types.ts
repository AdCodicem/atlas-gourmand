import type { Unit } from "../../components/recipe/scaling";
import type { Lang, Locale } from "../i18n";

/** A name's grammatical gender, where its language has one: masculine or feminine. */
export type Gender = "m" | "f";

/**
 * Which form of the definite article (and the preposition fused with it) a catalog writes before
 * a name: French « du phở », « de la flamiche », « de l'ossobuco » — `plain`, `feminine`,
 * `elided`. A catalog that writes them keys each sentence `<key>`, `<key>Feminine`,
 * `<key>Elided`; a language with one form (English) always answers `plain`.
 */
export type ArticleForm = "plain" | "feminine" | "elided";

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
  /**
   * Whether a unit of measure written after an amount takes its plural — the converter's cups,
   * pints and glasses, whose words come from the catalog: French from two, like any count
   * (« 1 ½ tasse », « 2 tasses »); English past one, a fraction under one reading singular as a
   * measuring set reads it ("¾ cup", "1 cup", "1 ½ cups").
   */
  isPluralMeasure(amount: number): boolean;
  /**
   * A foodstuff's name after a quantity: « 100 g de farine », « 2 c. à s. d'huile » — elided
   * before a vowel or a mute h —, "100 g of flour". Never an article: French writes « 100 g
   * d'huile », not « de l'huile » (that partitive stands without a quantity, and would need the
   * noun's gender).
   */
  of(name: string): string;
  /**
   * Whether an article or a preposition elides before this name: French « de l'Ossobuco », « d'huile »
   * — a vowel, or a mute h —, never in English. A catalog that writes both sentences picks by it
   * (`family.daughter`, `family.daughterElided`); a screen never tests a letter itself.
   */
  elides(name: string): boolean;
  /**
   * The article's form before a name of that gender (`ArticleForm`): in French, elided before a
   * vowel or a mute h whatever the gender (`elides`), otherwise by the gender — « du », « de la »;
   * always `plain` in English. The gender is the content's (a recipe card's `gender`), never
   * guessed from the name.
   */
  article(name: string, gender: Gender): ArticleForm;
  /** A decimal number, rounded to `digits` decimals at most: « 1,5 » — "1.5" */
  decimal(value: number, digits?: number): string;
  /** A list read as a sentence: « a, b et c » — "a, b, and c" */
  list(items: string[]): string;
  /** A list after a negation (« sans … », "without …"): « a, ni b, ni c » — "a, b, or c" */
  norList(items: string[]): string;
}
