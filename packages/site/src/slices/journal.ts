import type { ImageSource, Lang, Locale, StampInk } from "@atlas-gourmand/ui";
import type { LabelFacts, LabelFamily, LabelId, LabelShape } from "../labels";
import { contentOf } from "../content/contentOf";
import { countryZone, recipeStructures } from "../content/data";
import { sketchProps, type DishSketch } from "../content/dishSketches";
import { labelFacts, recipeGestures } from "../content/labels";
import type { Label } from "../content/labelTexts";
import { sliceCard, type SliceCard, type SliceOptions } from "./recipe";

/*
 * What the journal's pages read — « Ton carnet », « Tes étiquettes », a label's public page — as
 * plain data. The reader's journal itself is never in a slice: the pages are prerendered for every
 * reader and fill once hydrated, from the device or the account. A slice carries what they draw it
 * with: the recipes' cards, the labels' words and cuts, and the facts the labels' rules read.
 */

/** A label as a page draws it: its cut, its ink, its picture once drawn, its words. */
export interface LabelEntry {
  id: LabelId;
  family: LabelFamily;
  shape: LabelShape;
  ink: StampInk;
  secret?: boolean;
  picture?: ImageSource;
  title: string;
  cond: string;
  done: string;
  lede: string;
  hint?: string;
}

/** A label of the content, as a slice carries it — its slugs and its brief stay behind. */
function labelEntry(l: Label): LabelEntry {
  return {
    id: l.id,
    family: l.family,
    shape: l.shape,
    ink: l.ink,
    ...(l.secret && { secret: true }),
    ...(l.picture && { picture: l.picture }),
    title: l.title,
    cond: l.cond,
    done: l.done,
    lede: l.lede,
    ...(l.hint && { hint: l.hint }),
  };
}

/** Every label, in the catalog's order, in a locale — what the header's toast and the journal's pages draw. */
export function labelEntries(locale: Locale): LabelEntry[] {
  return contentOf(locale).labels.map(labelEntry);
}

/** A recipe the journal's pages may show — a stamp, a favorite, a recipe to make again. */
export interface JournalCard extends SliceCard {
  image?: DishSketch;
  imageAlt?: string;
}

/** What « Ton carnet » and « Tes étiquettes » read. */
export interface JournalPageData {
  locale: Locale;
  lang: Lang;
  /** Every recipe a stamp or a favorite may name: the published ones */
  recipes: JournalCard[];
  /** How many countries those recipes come from — the passport's « / 24 » */
  countries: number;
  /** The labels, in the catalog's order */
  labels: LabelEntry[];
  /** What the labels' rules read of the content */
  facts: LabelFacts;
}

/** What the journal's pages read, in a locale; `published` keeps the recipes to those the site serves. */
export function journalPageData(locale: Locale, options: SliceOptions = {}): JournalPageData {
  const content = contentOf(locale);
  const published = options.published ?? (() => true);
  const recipes = content.recipes.filter((r) => published(r.id));
  return {
    locale: content.locale,
    lang: content.lang,
    recipes: recipes.map((r) => ({ ...sliceCard(r), ...sketchProps(r.id, content.locale) })),
    countries: new Set(recipes.map((r) => r.countryCode.toUpperCase())).size,
    labels: content.labels.map(labelEntry),
    facts: labelFacts(published),
  };
}

/** A recipe that leads to a label, as its public page cites it. */
export interface LabelRecipe {
  id: string;
  title: string;
  lang?: string;
  native?: SliceCard["native"];
  country: string;
  /** Its card's subtitle — the line under the dish */
  note?: string;
  image?: DishSketch;
  imageAlt?: string;
  /** What the placeholder says while the dish has no sketch */
  sketch?: string;
}

/** What a label's public page reads: the label, and the published recipes that lead there. */
export interface LabelPageData {
  locale: Locale;
  lang: Lang;
  label: LabelEntry;
  recipes: LabelRecipe[];
}

/** The gesture family each gesture label counts. */
const GESTURE_LABELS: Partial<Record<LabelId, string>> = {
  "sharp-blade": "cut",
  "golden-pestle": "pound",
  patience: "keep",
  "light-hand": "bind",
};

/**
 * The recipes that lead to a label — for the ones a recipe can earn: the gestures, a zone, a family.
 * Three at most, from different families and different countries.
 */
function leadsTo(id: LabelId, published: (id: string) => boolean): string[] {
  const recipes = recipeStructures.filter((r) => !r.mother && published(r.id));
  const gesture = GESTURE_LABELS[id];
  let found: string[] = [];
  if (gesture)
    found = recipes
      .filter((r) => (recipeGestures(r.id) as string[]).includes(gesture))
      .map((r) => r.id);
  else if (id === "southeast-asia")
    found = recipes.filter((r) => countryZone[r.countryCode] === "southeast-asia").map((r) => r.id);
  else if (id === "whole-family")
    found = recipes
      .filter((r) => recipeStructures.some((d) => d.mother === r.id && published(d.id)))
      .map((r) => r.id);
  const countries = new Set<string>();
  return found
    .filter((rid) => {
      const cc = recipeStructures.find((r) => r.id === rid)!.countryCode;
      if (countries.has(cc)) return false;
      countries.add(cc);
      return true;
    })
    .slice(0, 3);
}

/** A label's public page, in a locale — the same for every reader. */
export function labelData(id: string, locale: Locale, options: SliceOptions = {}): LabelPageData {
  const content = contentOf(locale);
  const label = content.labels.find((l) => l.id === id);
  if (!label) throw new Error(`No label "${id}"`);
  const published = options.published ?? (() => true);
  return {
    locale: content.locale,
    lang: content.lang,
    label: labelEntry(label),
    recipes: leadsTo(label.id, published).flatMap((rid) => {
      const r = content.recipes.find((x) => x.id === rid);
      if (!r) return [];
      return [
        {
          id: r.id,
          title: r.title,
          ...(r.lang && { lang: r.lang }),
          ...(r.native && { native: r.native }),
          country: r.country,
          ...(r.subtitle && { note: r.subtitle }),
          ...sketchProps(r.id, content.locale),
          ...(r.sketch && { sketch: r.sketch }),
        },
      ];
    }),
  };
}
