import type { Batch, Gender, Lang, Locale, NativeName, Pantry } from "@atlas-gourmand/ui";
import { exploreCatalogs, recipeCatalogs } from "../catalogs";
import { SHOWN_DIETS } from "../content/adapt";
import { contentOf } from "../content/contentOf";
import type { DemoRecipe, Preparation, RecipeFacets } from "../content/data";
import { dishSketch, dishSketchFile, sketchProps, type DishSketch } from "../content/dishSketches";
import type { RecipePage } from "../content/recipePages";
import { dietLabel, valueLabel } from "../content/searchModel";
import { terroirOf } from "../content/subdivisions";
import { breaksOf, citedIn, peeksOf, type PeekData } from "./peeks";
import { catalogIn } from "./words";

/*
 * A page's slice: what one page shows, in one language, as plain data — what JSON says and reads
 * back unchanged. A screen reads its slice and nothing else of the content: the real site builds
 * it at build time and carries it in the page (ADR 0013), the mockup builds it from the content it
 * bundles.
 */

/** What decides which recipes have a page — the site's call; every recipe has one when absent. */
export interface SliceOptions {
  /** Whether a recipe is published: a family, a list, a link only names the published ones */
  published?: (id: string) => boolean;
}

/** What a recipe's page is built with: the published recipes, and whether it previews. */
export interface RecipeSliceOptions extends SliceOptions {
  /**
   * Whether the page carries the previews of what it cites — on by default; off, `peeks` is empty
   * and every mark reads as its plain words
   */
  previews?: boolean;
}

/** What a page shows of a recipe's card — its words in the page's language. */
export type SliceCard = Pick<
  DemoRecipe,
  | "id"
  | "title"
  | "lang"
  | "native"
  | "stamp"
  | "subtitle"
  | "countryCode"
  | "country"
  | "region"
  | "regionId"
  | "ink"
  | "stampShape"
  | "time"
  | "tags"
  | "sketch"
>;

/** A dish's French gender, which every card with a page carries: never guessed from its name. */
function genderOf(card: DemoRecipe): Gender {
  if (!card.gender) throw new Error(`The recipe "${card.id}" has a page but no gender`);
  return card.gender;
}

/** A card, as a slice holds it: only what a page shows of it. */
export function sliceCard(r: DemoRecipe): SliceCard {
  const {
    id,
    title,
    lang,
    native,
    stamp,
    subtitle,
    countryCode,
    country,
    region,
    regionId,
    ink,
    stampShape,
    time,
    tags,
    sketch,
  } = r;
  return {
    id,
    title,
    lang,
    native,
    stamp,
    subtitle,
    countryCode,
    country,
    region,
    regionId,
    ink,
    stampShape,
    time,
    tags,
    sketch,
  };
}

/** A recipe of the family, as its line and its vignettes name it. */
export interface FamilyMember {
  id: string;
  title: string;
  lang?: string;
  native?: NativeName;
  time: string;
  /** What sets it apart in its family, a few words — « au bœuf », « en rouleaux » */
  short: string;
  /**
   * Its sketch, drawn flat on its vignette beside its name — decorative there, so without its
   * words; none until it exists, and the vignette keeps the striped placeholder
   */
  sketch?: Omit<DishSketch, "alt">;
}

/**
 * A sister of the family, as the page may offer her to a reader its profile doesn't suit (« Pas
 * adaptable à ton profil »): her card's words and her lines, which the reader's diets are tried
 * against once hydrated.
 */
export interface FamilySister {
  id: string;
  title: string;
  lang?: string;
  native?: NativeName;
  country: string;
  subtitle: string;
  /** What the placeholder says while she has no sketch */
  sketch?: string;
  image?: DishSketch;
  imageAlt?: string;
  ingredients: RecipePage["ingredients"];
}

/**
 * What the cooking mode reads of a recipe's page: its lines, its steps and its cuts, and what the
 * reader's choice follows (`adaptRecipe`) — never the story, the postcard, the place, the lead nor
 * the family, which stay behind on the recipe's page.
 */
export type CookPage = Pick<
  RecipePage,
  "id" | "baseServings" | "ingredients" | "steps" | "equipment" | "techniques" | "prepCuts"
>;

/** What the cooking mode reads: the recipe's card and the part of its page it cooks from. */
export interface CookData {
  locale: Locale;
  lang: Lang;
  card: SliceCard;
  /** The part of the recipe's page it cooks from — a declination read over its mother */
  page: CookPage;
  /** The foodstuffs its lines and their alternatives name, in the page's language */
  pantry: Pantry;
  /** The gestures it asks for and its cuts are made with, named — by gesture id */
  techniques: Record<string, string>;
}

/** What a recipe's page reads. */
export interface RecipeData extends CookData {
  /** The recipe's page, whole — a declination read over its mother */
  page: RecipePage;
  /**
   * Its family, the mother first, then her declinations in the cards' order — only the published
   * ones, and none at all when the mother isn't: a family is read from its mother
   */
  family: FamilyMember[];
  /**
   * How the family is named on its line and its vignettes: « phở », in its own language, with its
   * mother's French gender (« La famille du phở », « de la flamiche »)
   */
  familyName?: { name: string; lang?: string; gender: Gender };
  /**
   * The recipe a declination declines — named in « Une déclinaison du … » and « Ce qui change »,
   * published or not —, with its French gender
   */
  mother?: { id: string; title: string; lang?: string; gender: Gender };
  /** The preparations its lines name: made at home, a batch poured into the basket in their place */
  preparations: Array<Pick<Preparation, "ref" | "the" | "vessel">>;
  /**
   * What a batch of each of those preparations takes, by ref — a preparation made of another
   * brings that one's too: what `addToBasket` pours in their place; their foodstuffs join `pantry`
   */
  batches: Record<string, Batch>;
  /** The diets the page may say the reader's choice now meets, named */
  diets: Record<string, string>;
  /**
   * The published sisters of its family, their lines with them — what a reader's profile is tried
   * against when the recipe itself can't suit it; their foodstuffs join `pantry`
   */
  sisters: FamilySister[];
  /**
   * The diets what it cites breaks, by key — its lines, their alternatives, its preparations' batches,
   * what its previews open on —: what says one of its reader's allergens once hydrated
   */
  breaks: Record<string, string[]>;
  /** The dish's sketch — none until it exists, and the page keeps the striped placeholder */
  sketch?: DishSketch;
  /** The minutes from the first gesture to the table, and at the stove */
  minutes: RecipeFacets["minutes"];
  /** The diet schema.org may name (`VegetarianDiet`, `VeganDiet`) */
  diet?: RecipeFacets["diet"];
  /** The course it is first served as, in words — the structured data's category */
  category?: string;
  /** The trail's first step, « Accueil » */
  home: string;
  /** The trail's second, « Explorer » — the explore page, which its places' pages hang from */
  explore: string;
  /**
   * Where it lies, the country first, then its region and its department in a detailed country
   * (ADR 0016), named in the page's language: the trail's steps between Explorer and the dish, for
   * those the app gives a page (`recipeBetween`)
   */
  places: Array<{ id: string; name: string }>;
  /**
   * The recipe's terroir, when its place is an area (`TERROIRS`): washed in its ink on the
   * waypoint — none for a town
   */
  terroir?: ReadonlyArray<readonly [number, number]>;
  /**
   * The previews of what the page cites — its lines and their alternatives, its utensils, its
   * gestures, the marks of its steps and tips —, by key: only what has a page (a sheet, a
   * published preparation)
   */
  peeks: Record<string, PeekData>;
}

/** Every ref a page's ingredient lines and their alternatives cite. */
function refsOf(page: RecipePage): Set<string> {
  return new Set(
    page.ingredients.flatMap((g) =>
      g.items.flatMap((it) => [it.ref, ...(it.alternatives ?? []).map((a) => a.ref)]),
    ),
  );
}

/**
 * Every key a recipe's page cites: its lines and their alternatives, its utensils, the gestures of
 * « Les gestes », and the marks of its texts (steps, tips).
 */
export function citedBy(page: RecipePage): Set<string> {
  return new Set([
    ...refsOf(page),
    ...page.equipment.flatMap((e) => (e.ref ? [e.ref] : [])),
    ...page.techniques.map((t) => t.id),
    ...citedIn(page),
  ]);
}

/** The gestures a page asks for and those its cuts are made with. */
function gesturesOf(page: RecipePage): Set<string> {
  return new Set([
    ...page.techniques.map((t) => t.id),
    ...page.steps.flatMap((st) => (st.cook.cuts ?? []).map((c) => c.technique)),
    ...Object.values(page.prepCuts).map((c) => c.technique),
  ]);
}

/**
 * What the cooking mode reads of a recipe, in a locale — the recipe must have a page.
 */
export function cookData(id: string, locale: Locale): CookData {
  const {
    locale: at,
    lang,
    card,
    page,
    pantry,
    techniques,
  } = recipeData(id, locale, { previews: false });
  const { baseServings, ingredients, steps, equipment, prepCuts } = page;
  return {
    locale: at,
    lang,
    card,
    page: {
      id: page.id,
      baseServings,
      ingredients,
      steps,
      equipment,
      techniques: page.techniques,
      prepCuts,
    },
    pantry,
    techniques,
  };
}

/**
 * What a recipe's page reads, in a locale — the recipe must have a page. `published` keeps its
 * family to the recipes that have a page on the site.
 */
export function recipeData(
  id: string,
  locale: Locale,
  options: RecipeSliceOptions = {},
): RecipeData {
  const content = contentOf(locale);
  const { lang } = content;
  const published = options.published ?? (() => true);
  const card = content.recipes.find((r) => r.id === id);
  const page = content.recipePages[id];
  if (!card || !page) throw new Error(`recipeData: no page for « ${id} »`);
  const terroir = terroirOf(card.countryCode, card.regionId);
  const lower = (text: string) => text.toLocaleLowerCase(lang);

  // The family, read from its mother: a sister without a page, or unpublished, isn't named.
  const motherId = card.mother ?? id;
  const motherCard = content.recipes.find((r) => r.id === motherId);
  const motherPage = content.recipePages[motherId];
  const members = content.recipes.filter(
    (r) =>
      (r.id === motherId || r.mother === motherId) &&
      r.id in content.recipePages &&
      published(r.id),
  );
  const family: FamilyMember[] =
    motherCard && motherPage && members.some((r) => r.id === motherId)
      ? [motherCard, ...members.filter((r) => r.id !== motherId)].map((r) => {
          const sketch = dishSketchFile(r.id);
          return {
            id: r.id,
            title: r.title,
            lang: r.lang,
            native: r.native,
            time: r.time,
            short: content.recipePages[r.id].short,
            ...(sketch && { sketch }),
          };
        })
      : [];

  const refs = refsOf(page);
  const sisters: FamilySister[] = members
    .filter((r) => r.id !== id)
    .map((r) => ({
      id: r.id,
      title: r.title,
      ...(r.lang && { lang: r.lang }),
      ...(r.native && { native: r.native }),
      country: r.country,
      subtitle: r.subtitle,
      ...(r.sketch && { sketch: r.sketch }),
      ...sketchProps(r.id, content.locale),
      ingredients: content.recipePages[r.id].ingredients,
    }));
  // The preparations it pours, down to what is bought — a preparation made of another brings its batch.
  const batches: Record<string, Batch> = {};
  const pour = (ref: string) => {
    const batch = content.batches[ref];
    if (!batch || batches[ref]) return;
    batches[ref] = batch;
    batch.items.forEach((it) => pour(it.ref));
  };
  refs.forEach(pour);
  const pantryRefs = new Set([
    ...refs,
    ...Object.values(batches).flatMap((b) => b.items.map((it) => it.ref)),
    ...sisters.flatMap((r) => [...refsOf(content.recipePages[r.id])]),
  ]);
  const pantry: Pantry = Object.fromEntries(
    [...pantryRefs].flatMap((ref) => (content.pantry[ref] ? [[ref, content.pantry[ref]]] : [])),
  );
  const techniques = Object.fromEntries(
    [...gesturesOf(page)].flatMap((g) => {
      const sheet = content.techniqueSheets.find((t) => t.id === g);
      return sheet ? [[g, sheet.name]] : [];
    }),
  );
  const { minutes, courses, diet } = card.facets;
  return {
    locale: content.locale,
    lang,
    card: sliceCard(card),
    page,
    pantry,
    batches,
    techniques,
    family: family.length > 1 ? family : [],
    familyName:
      family.length > 1 && motherCard
        ? {
            name: motherPage.family?.name ?? lower(motherCard.title),
            lang: motherPage.family?.lang,
            gender: genderOf(motherCard),
          }
        : undefined,
    mother:
      card.mother && motherCard
        ? {
            id: motherCard.id,
            title: motherCard.title,
            lang: motherCard.lang,
            gender: genderOf(motherCard),
          }
        : undefined,
    preparations: content.preparations
      .filter((p) => refs.has(p.ref))
      .map(({ ref, the, vessel }) => ({ ref, the, vessel })),
    diets: Object.fromEntries(SHOWN_DIETS.map((d) => [d, dietLabel(d, content)])),
    sisters: options.previews === false ? [] : sisters,
    breaks: options.previews === false ? {} : breaksOf(citedBy(page), locale),
    sketch: dishSketch(id, content.locale),
    minutes,
    diet,
    category: courses.length > 0 ? valueLabel("course", courses[0], content) : undefined,
    home: catalogIn(recipeCatalogs, content.locale).trail.home,
    explore: catalogIn(exploreCatalogs, content.locale).place.explore,
    places: [{ id: card.countryCode, name: card.country }, ...(card.subdivisions ?? [])],
    ...(terroir && { terroir }),
    peeks: options.previews === false ? {} : peeksOf(citedBy(page), locale, { published }),
  };
}
