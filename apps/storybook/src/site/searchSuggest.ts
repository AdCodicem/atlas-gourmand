import { useMemo } from "react";
import {
  countValues,
  foldText,
  indexTree,
  type FacetDef,
  type FacetSelection,
  type SuggestionGroup,
} from "@atlas-gourmand/ui";
import { pantry, recipes, type DemoRecipe } from "./data";
import {
  currentSeason,
  placeLabel,
  PLACE_TREE,
  PROTEIN_WORDS,
  searchFacets,
  VALUES,
  type SearchContext,
} from "./searchModel";

/** Every ingredient the recipes call for, by its pantry name. */
export const INGREDIENTS = [...new Set(recipes.flatMap((r) => r.facets.ingredients))]
  .map((ref) => ({ value: ref, label: pantry[ref]?.name ?? ref }))
  .sort((a, b) => a.label.localeCompare(b.label, "fr"));
export const ingredientName = (ref: string) => pantry[ref]?.name ?? ref;
export const PLACE_INDEX = indexTree(PLACE_TREE);
export const PLACE_KEYS = [...PLACE_INDEX.children.keys()];

/** The reader's context and the facets built on it — the Search screen's and the header's. */
export function useSearchFacets(isCooked: (id: string) => boolean) {
  const ctx: SearchContext = useMemo(() => {
    const tasted = new Set(recipes.filter((r) => isCooked(r.id)).map((r) => r.countryCode));
    return { isCooked, tasted, season: currentSeason() };
  }, [isCooked]);
  const facets = useMemo(() => searchFacets(ctx), [ctx]);
  return { ctx, facets };
}

/** The selection with one more value, unless it holds it already. */
export const addValue = (facet: string, v: string) => (cur: FacetSelection) =>
  (cur[facet] ?? []).includes(v) ? cur : { ...cur, [facet]: [...(cur[facet] ?? []), v] };

/**
 * What the typed words could mean — an ingredient, a protein, a place, a course, a recipe — each
 * with what picking it would show given the current selection. Shared by the Search screen's
 * field and the header's.
 */
export function suggestionGroups({
  q,
  sel,
  facets,
  pick,
  openRecipe,
}: {
  /** The typed words, folded (`foldText`) */
  q: string;
  sel: FacetSelection;
  facets: FacetDef<DemoRecipe>[];
  /** Applies a change of selection — the picked filter */
  pick: (change: (cur: FacetSelection) => FacetSelection) => void;
  openRecipe: (id: string) => void;
}): SuggestionGroup[] {
  if (!q) return [];
  const count = (facet: string, values: readonly string[]) =>
    countValues(recipes, facets, sel, facet, values);
  const taken = new Set([...(sel.with ?? []), ...(sel.without ?? [])]);
  const ing = INGREDIENTS.filter((x) => !taken.has(x.value) && foldText(x.label).includes(q)).slice(
    0,
    3,
  );
  const ingCount = count(
    "with",
    ing.map((x) => x.value),
  );
  const pr = VALUES.protein.filter(
    ([v, l]) => foldText(l).includes(q) || PROTEIN_WORDS[v].some((w) => foldText(w).startsWith(q)),
  );
  const prCount = count(
    "protein",
    pr.map(([v]) => v),
  );
  const places = PLACE_KEYS.filter(
    (k) => k[0] !== "n" && foldText(placeLabel(k)).includes(q),
  ).slice(0, 3);
  const placeCount = count("place", places);
  const courses = VALUES.course.filter(([, l]) => foldText(l).includes(q));
  const courseCount = count(
    "course",
    courses.map(([v]) => v),
  );
  const named = recipes
    .filter((r) => [r.title, r.native, r.subtitle].some((t) => t && foldText(t).includes(q)))
    .slice(0, 3);
  const zone = (cc: string) => {
    const parent = PLACE_INDEX.parent.get(`k:${cc}`);
    return parent ? placeLabel(parent) : undefined;
  };
  return [
    {
      id: "ingredient",
      title: "Ingrédient",
      items: ing.map((x) => ({
        id: x.value,
        label: x.label,
        withPrefix: true,
        count: ingCount[x.value],
        onPick: () => pick(addValue("with", x.value)),
        alt: {
          label: "sans",
          ariaLabel: `Exclure ${x.label}`,
          onPick: () => pick(addValue("without", x.value)),
        },
      })),
    },
    {
      id: "protein",
      title: "Protéine principale",
      items: pr.map(([v, l]) => ({
        id: v,
        label: l,
        count: prCount[v],
        onPick: () => pick(addValue("protein", v)),
      })),
    },
    {
      id: "place",
      title: "Pays et région",
      items: places.map((k) => ({
        id: k,
        label: placeLabel(k),
        lang: k === "k:VN" ? "vi" : undefined,
        sub:
          k[0] === "r"
            ? placeLabel(`k:${k.slice(2).split("|")[0]}`)
            : k[0] === "k"
              ? zone(k.slice(2))
              : undefined,
        count: placeCount[k],
        onPick: () => pick(addValue("place", k)),
      })),
    },
    {
      id: "course",
      title: "Au menu",
      items: courses.map(([v, l]) => ({
        id: v,
        label: l,
        count: courseCount[v],
        onPick: () => pick(addValue("course", v)),
      })),
    },
    {
      id: "recipe",
      title: "Recette",
      items: named.map((r) => ({
        id: r.id,
        label: r.title,
        lang: r.lang,
        title: true,
        sub: r.country,
        onPick: () => openRecipe(r.id),
      })),
    },
  ];
}
