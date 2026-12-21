import {
  cutGaugeSize,
  grammarOf,
  type CutGaugeProps,
  type Locale,
  type PeekSheet,
} from "@atlas-gourmand/ui";
import { siteCatalogs } from "../catalogs";
import { contentOf } from "../content/contentOf";
import { sketchProps } from "../content/dishSketches";
import { SHEET_NAMES } from "../content/origins";
import type { Route } from "../paths";
import type { SliceOptions } from "./recipe";
import { interpolate } from "../content/searchTexts";
import { catalogIn } from "./words";

/*
 * Previews — the index card a word pulls out when the reader stops on it — as plain data: what a
 * page carries for the words it cites, and its screen draws into a `Peek` (`peekSheet`,
 * `screens/peeks.tsx`). Four things have one: a foodstuff with a sheet in the encyclopedia, a
 * utensil, a gesture, and a preparation whose recipe is published. One key finds them all (a
 * pantry ref, a utensil or gesture id).
 *
 * Everything is written in the page's language: the sheets' words from the content, the card's
 * own (« À défaut », « Où le trouver »…) from the `site` catalog. What the reader's profile adds
 * (an allergen, M06) is the app's, never the slice's.
 */

/** The card's own words, the cut's gauge as `CutGauge`'s props, and where its link leads. */
export interface PeekData extends Omit<
  PeekSheet,
  "visual" | "visualWide" | "warning" | "href" | "onOpen" | "linkLabel" | "rows"
> {
  /** Two or three answers, a line or two each, written for the card */
  rows: Array<{ label: string; value: string }>;
  /** The full page its foot link leads to: a sheet, or the preparation's recipe */
  route: Route;
  /** A cut's gauge, drawn life size in place of the thumbnail */
  gauge?: Pick<CutGaugeProps, "shape" | "section" | "length" | "thickness" | "angle">;
  /** Whether the gauge is laid across the card, with its dimensions: longer than the frame */
  gaugeWide?: boolean;
}

/** What decides where a preview leads: the site's published recipes, a sheet's section. */
export interface PeekOptions extends SliceOptions {
  /** Opens a sheet on its addresses — what the shopping list asks for */
  section?: "buy";
}

/** The square frame a preview gives a cut's gauge — a longer cut takes the card's full width. */
const PEEK_FRAME = 74;

/** The preview of whatever answers to this key, in a locale — none when nothing has a page. */
export function peekData(
  ref: string,
  locale: Locale,
  { published = () => true, section }: PeekOptions = {},
): PeekData | undefined {
  const content = contentOf(locale);
  const { lang } = content;
  const w = catalogIn(siteCatalogs, locale).peek;
  const lower = (text: string) => text.toLocaleLowerCase(lang);
  const sheetSection = section ? { section } : {};

  const ingredient = content.ingredientSheets.find((i) => i.ref === ref);
  if (ingredient)
    return {
      kind: "ingredient",
      seed: ref,
      heading: interpolate(w.ingredientHeading, {
        category: lower(content.ingredientCategorySingular[ingredient.category]),
      }),
      reference: interpolate(w.ingredientReference, { number: ingredient.record.number }),
      name: ingredient.name,
      ...(ingredient.lang && { lang: ingredient.lang }),
      ...(SHEET_NAMES[ref] && { native: SHEET_NAMES[ref] }),
      lede: ingredient.lede,
      ...(ingredient.drawing.src && { image: ingredient.drawing.src }),
      imageAlt: ingredient.drawing.alt,
      rows: [
        ...(ingredient.peek.substitute
          ? [{ label: w.substitute, value: ingredient.peek.substitute }]
          : []),
        { label: w.where, value: ingredient.peek.where },
      ],
      route: { screen: "encyclopedia", view: { tab: "ingredients", item: ref, ...sheetSection } },
    };

  const utensil = content.utensilSheets.find((u) => u.id === ref);
  if (utensil)
    return {
      kind: "utensil",
      seed: ref,
      heading: w.utensilHeading,
      reference: interpolate(w.utensilReference, { number: utensil.record.number }),
      name: utensil.name,
      ...(utensil.lang && { lang: utensil.lang }),
      ...(SHEET_NAMES[ref] && { native: SHEET_NAMES[ref] }),
      lede: utensil.lede,
      ...(utensil.sketch.src && { image: utensil.sketch.src }),
      imageAlt: utensil.sketch.alt,
      rows: [
        { label: w.fallback, value: utensil.peek.fallback },
        { label: w.where, value: utensil.peek.where },
      ],
      route: { screen: "encyclopedia", view: { tab: "utensils", item: ref, ...sheetSection } },
    };

  const technique = content.techniqueSheets.find((t) => t.id === ref);
  if (technique) {
    const { gauge } = technique;
    // Alone in the square frame when it fits; across the card, with its dimensions, otherwise.
    const wide =
      !!gauge &&
      cutGaugeSize({ ...gauge, dimensions: false }, grammarOf(locale)).width > PEEK_FRAME;
    return {
      kind: "technique",
      seed: ref,
      heading: interpolate(w.techniqueHeading, {
        family: lower(content.techniqueFamilies[technique.family]),
      }),
      reference: interpolate(w.techniqueReference, { number: technique.record.number }),
      name: technique.name,
      lede: technique.lede,
      ...(gauge && { gauge, gaugeWide: wide }),
      imageNote: lower(technique.name),
      rows: [
        { label: w.tool, value: technique.peek.tool },
        { label: w.measure, value: technique.peek.measure },
      ],
      route: { screen: "encyclopedia", view: { tab: "gestures", item: ref } },
    };
  }

  // A preparation previews its recipe — only where that recipe has a page.
  const preparation = content.preparations.find((p) => p.ref === ref);
  const recipe = preparation && content.recipes.find((r) => r.id === preparation.recipe);
  if (preparation && recipe && published(recipe.id))
    return {
      kind: "preparation",
      seed: ref,
      heading: w.preparationHeading,
      reference: recipe.country,
      name: recipe.title,
      ...(recipe.lang && { lang: recipe.lang }),
      ...(recipe.native && { native: recipe.native }),
      lede: recipe.subtitle,
      ...sketchProps(recipe.id, content.locale),
      imageNote: recipe.sketch,
      rows: [
        {
          label: w.time,
          value: preparation.rest
            ? interpolate(w.timeThenRest, { time: recipe.time, rest: preparation.rest })
            : recipe.time,
        },
        {
          // What one batch takes, by its catalog names: the card never says more than the recipe.
          label: w.inside,
          value: grammarOf(locale).list(
            preparation.batch.items.map(
              (item) => item.name ?? content.pantry[item.ref]?.name ?? item.ref,
            ),
          ),
        },
        { label: w.keeps, value: preparation.keeps },
      ],
      route: { screen: "recipe", id: recipe.id },
    };

  return undefined;
}

/** « [[ref|texte]] » and « [[group:ref|texte]] » — a mark citing what may have a page. */
const CITES = /\[\[([a-z0-9:-]+)\|[^\]]+\]\]/g;

/** Every key a text (or any plain data, read as JSON) cites by its marks — a group's ref by its ref. */
export function citedIn(data: unknown): string[] {
  const text = typeof data === "string" ? data : JSON.stringify(data);
  return [...text.matchAll(CITES)]
    .map(([, key]) => key)
    .filter((key) => !key.startsWith("oven:"))
    .map((key) => key.slice(key.indexOf(":") + 1));
}

/** The previews of these keys, by key — only those that have a page. */
export function peeksOf(
  keys: Iterable<string>,
  locale: Locale,
  options: PeekOptions = {},
): Record<string, PeekData> {
  const peeks: Record<string, PeekData> = {};
  for (const key of new Set(keys)) {
    const peek = peekData(key, locale, options);
    if (peek) peeks[key] = peek;
  }
  return peeks;
}

/**
 * The diets each key breaks, what a page needs to say one of its reader's allergens once hydrated
 * (`useAllergyWarning`): a foodstuff its own `breaks`, a preparation what its batch takes too —
 * nothing for a key that breaks none. Keys, refs and diet keys only: no word.
 */
export function breaksOf(keys: Iterable<string>, locale: Locale): Record<string, string[]> {
  const { pantry, batches } = contentOf(locale);
  const of = (ref: string, depth = 0): string[] => [
    ...(pantry[ref]?.breaks ?? []),
    ...(depth < 3 ? (batches[ref]?.items ?? []).flatMap((it) => of(it.ref, depth + 1)) : []),
  ];
  const out: Record<string, string[]> = {};
  for (const key of new Set(keys)) {
    const found = [...new Set(of(key))];
    if (found.length) out[key] = found;
  }
  return out;
}
