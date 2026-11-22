import { useMemo } from "react";
import type { TFunction } from "i18next";
import {
  countValues,
  foldText,
  indexTree,
  langOf,
  type FacetDef,
  type FacetSelection,
  type SuggestionGroup,
  type TreeIndex,
  type TreeNode,
  shownNativeName,
} from "@atlas-gourmand/ui";
import type { DemoRecipe } from "./data";
import { useJournal } from "./journalContext";
import { useContent } from "./content";
import type { SearchContent } from "./content/searchTexts";
import {
  currentSeason,
  panelTitle,
  placeLabel,
  placeTree,
  searchFacets,
  type SearchContext,
} from "./searchModel";

/** What the search lists in one language — the same keys in every language, in its own order. */
export interface SearchLists {
  /** Every ingredient the recipes call for, by its pantry name, in the language's alphabetical order */
  ingredients: Array<{ value: string; label: string }>;
  /** The « Pays et région » tree, countries and regions in the language's alphabetical order */
  placeTree: TreeNode[];
  placeIndex: TreeIndex;
  /** Every place of the tree, in the tree's order */
  placeKeys: string[];
}

const lists = new WeakMap<SearchContent, SearchLists>();

/** The search's lists in the content's language — built once per content. */
export function searchLists(content: SearchContent): SearchLists {
  let found = lists.get(content);
  if (!found) {
    const lang = langOf(content.search.locale);
    const name = (ref: string) => content.pantry[ref]?.name ?? ref;
    const tree = placeTree(content);
    const index = indexTree(tree);
    found = {
      ingredients: [...new Set(content.recipes.flatMap((r) => r.facets.ingredients))]
        .map((ref) => ({ value: ref, label: name(ref) }))
        .sort((a, b) => a.label.localeCompare(b.label, lang)),
      placeTree: tree,
      placeIndex: index,
      placeKeys: [...index.children.keys()],
    };
    lists.set(content, found);
  }
  return found;
}

/** The reader's context and the facets built on it — the Search screen's and the header's. */
export function useSearchFacets(isCooked: (id: string) => boolean) {
  const { recipes } = useContent();
  const { hemisphere } = useJournal().prefs;
  const ctx: SearchContext = useMemo(() => {
    const tasted = new Set(recipes.filter((r) => isCooked(r.id)).map((r) => r.countryCode));
    return { isCooked, tasted, season: currentSeason(new Date(), hemisphere) };
  }, [isCooked, recipes, hemisphere]);
  const facets = useMemo(() => searchFacets(ctx), [ctx]);
  return { ctx, facets };
}

/** The selection with one more value, unless it holds it already. */
export const addValue = (facet: string, v: string) => (cur: FacetSelection) =>
  (cur[facet] ?? []).includes(v) ? cur : { ...cur, [facet]: [...(cur[facet] ?? []), v] };

/**
 * What the typed words could mean — an ingredient, a protein, a place, a course, a recipe — each
 * with what picking it would show given the current selection, in the reader's language. Shared by
 * the Search screen's field and the header's.
 */
export function suggestionGroups({
  q,
  sel,
  facets,
  pick,
  openRecipe,
  content,
  t,
}: {
  /** The typed words, folded (`foldText`) */
  q: string;
  sel: FacetSelection;
  facets: FacetDef<DemoRecipe>[];
  /** Applies a change of selection — the picked filter */
  pick: (change: (cur: FacetSelection) => FacetSelection) => void;
  openRecipe: (id: string) => void;
  /** What the words are read from: the recipes, the pantry, the search's words */
  content: SearchContent;
  t: TFunction<"search">;
}): SuggestionGroup[] {
  if (!q) return [];
  const { recipes, search } = content;
  const { ingredients, placeIndex, placeKeys } = searchLists(content);
  const count = (facet: string, values: readonly string[]) =>
    countValues(recipes, facets, sel, facet, values);
  const taken = new Set([...(sel.with ?? []), ...(sel.without ?? [])]);
  const ing = ingredients
    .filter((x) => !taken.has(x.value) && foldText(x.label).includes(q))
    .slice(0, 3);
  const ingCount = count(
    "with",
    ing.map((x) => x.value),
  );
  const pr = search.values.protein.filter(
    ([v, l]) =>
      foldText(l).includes(q) || search.proteinWords[v].some((w) => foldText(w).startsWith(q)),
  );
  const prCount = count(
    "protein",
    pr.map(([v]) => v),
  );
  const place = (k: string) => placeLabel(k, content);
  const places = placeKeys
    .filter((k) => k[0] !== "n" && foldText(place(k)).includes(q))
    .slice(0, 3);
  const placeCount = count("place", places);
  const courses = search.values.course.filter(([, l]) => foldText(l).includes(q));
  const courseCount = count(
    "course",
    courses.map(([v]) => v),
  );
  const named = recipes
    .filter((r) =>
      [r.title, r.native?.name, r.native?.romanized, r.subtitle].some(
        (x) => x && foldText(x).includes(q),
      ),
    )
    .slice(0, 3);
  const zone = (cc: string) => {
    const parent = placeIndex.parent.get(`k:${cc}`);
    return parent ? place(parent) : undefined;
  };
  return [
    {
      id: "ingredient",
      title: t("suggest.ingredient"),
      items: ing.map((x) => ({
        id: x.value,
        label: x.label,
        withPrefix: true,
        count: ingCount[x.value],
        onPick: () => pick(addValue("with", x.value)),
        alt: {
          label: t("suggest.without"),
          ariaLabel: t("suggest.withoutLabel", { label: x.label }),
          onPick: () => pick(addValue("without", x.value)),
        },
      })),
    },
    {
      id: "protein",
      title: panelTitle("protein", content),
      items: pr.map(([v, l]) => ({
        id: v,
        label: l,
        count: prCount[v],
        onPick: () => pick(addValue("protein", v)),
      })),
    },
    {
      id: "place",
      title: panelTitle("place", content),
      items: places.map((k) => ({
        id: k,
        label: place(k),
        lang: k === "k:VN" ? "vi" : undefined,
        sub:
          k[0] === "r"
            ? place(`k:${k.slice(2).split("|")[0]}`)
            : k[0] === "k"
              ? zone(k.slice(2))
              : undefined,
        count: placeCount[k],
        onPick: () => pick(addValue("place", k)),
      })),
    },
    {
      id: "course",
      title: panelTitle("course", content),
      items: courses.map(([v, l]) => ({
        id: v,
        label: l,
        count: courseCount[v],
        onPick: () => pick(addValue("course", v)),
      })),
    },
    {
      id: "recipe",
      title: t("suggest.recipe"),
      items: named.map((r) => ({
        id: r.id,
        label: r.title,
        lang: r.lang,
        title: true,
        native: shownNativeName(r.title, r.native),
        sub: r.country,
        onPick: () => openRecipe(r.id),
      })),
    },
  ];
}
