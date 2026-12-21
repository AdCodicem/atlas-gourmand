import { foldText, langOf, WORLD_ZONES, type TreeNode, type WorldZone } from "@atlas-gourmand/ui";
import { countryZone, pantryStructures, type DemoRecipe } from "./data";
import { DETAILED_COUNTRIES, OVERSEAS } from "./subdivisions";
import { interpolate, type SearchContent } from "./searchTexts";

/*
 * What the search's slice is built from, on the content's side: the « Pays et région » tree and
 * its names, which recipe a place holds, the allergies a card's key ingredients break. The engine
 * the screens run (`../search/engine.ts`) reads all of it from the slice and imports nothing of the
 * content; the structure — the facets' values, the panels, the sorts — is pure
 * (`../search/model.ts`), re-exported here for the content's readers.
 */
export * from "../search/model";

/* ===== Places: zone › country › region (› department) ===== */

/**
 * Keys of the « Pays et région » tree: `z:southeast-asia`, `k:VN`, `r:VN|hanoi` (the `regionId`), and `n:KR` for a country's
 * recipes that name no region — the box that keeps ticking every region from ticking the country.
 * A detailed country (`DETAILED_COUNTRIES`) nests its subdivisions instead of its `regionId`s:
 * `s:FR-HDF`, then `s:FR-59` — the terroir is never a node (ADR 0016).
 */
export function placeHit(r: DemoRecipe, key: string): boolean {
  const body = key.slice(2);
  switch (key[0]) {
    case "z":
      return countryZone[r.countryCode] === body;
    case "k":
      return r.countryCode === body;
    case "n":
      return r.countryCode === body && (DETAILED_COUNTRIES[body] ? !r.subdivision : !r.regionId);
    case "s":
      return r.subdivisions?.some((s) => s.id === body) ?? false;
    default:
      return `${r.countryCode}|${r.regionId}` === body;
  }
}

/** A country's name, as its recipes' cards write it. */
const countryName = (cc: string, recipes: DemoRecipe[]) =>
  recipes.find((r) => r.countryCode === cc)?.country ?? cc;

/** A place's name in the tree. */
export function placeLabel(
  key: string,
  content: Pick<SearchContent, "search" | "recipes">,
): string {
  const { search, recipes } = content;
  const body = key.slice(2);
  if (key[0] === "z") return search.zones[body as WorldZone] ?? body;
  if (key[0] === "k") return countryName(body, recipes);
  if (key[0] === "n") return search.places.noRegion;
  if (key[0] === "s") {
    for (const r of recipes) {
      const hit = r.subdivisions?.find((s) => s.id === body);
      if (hit) return hit.name;
    }
    return body;
  }
  const [cc, id] = body.split("|");
  return recipes.find((r) => r.countryCode === cc && r.regionId === id)?.region ?? id;
}

/**
 * What a place's row writes beside its name: the country an overseas region belongs to
 * (« Guadeloupe » — « France »), as the journal names it; nothing for any other place.
 */
export function placeNote(
  key: string,
  content: Pick<SearchContent, "search" | "recipes"> & {
    countries?: Array<{ countryCode: string; country: string }>;
  },
): string | undefined {
  const of = key[0] === "k" ? OVERSEAS[key.slice(2)] : undefined;
  if (!of) return undefined;
  return (
    content.recipes.find((r) => r.countryCode === of)?.country ??
    content.countries?.find((c) => c.countryCode === of)?.country ??
    of
  );
}

/** A place's name standing alone, out of the tree — as a tag. */
export function placeTag(key: string, content: Pick<SearchContent, "search" | "recipes">): string {
  return key[0] === "n"
    ? interpolate(content.search.places.countryNoRegion, {
        country: countryName(key.slice(2), content.recipes),
      })
    : placeLabel(key, content);
}

/**
 * The tree, built from the recipes: the aisles' culinary zones in their order (those with a recipe),
 * countries and regions alphabetical in the reading language — the names its cards write.
 */
export function placeTree(content: Pick<SearchContent, "search" | "recipes">): TreeNode[] {
  const { recipes } = content;
  const lang = langOf(content.search.locale);
  const byName = (a: string, b: string) => foldText(a).localeCompare(foldText(b), lang);
  return WORLD_ZONES.map((id) => {
    const inside = recipes.filter((r) => countryZone[r.countryCode] === id);
    const codes = [...new Set(inside.map((r) => r.countryCode))].sort((a, b) =>
      byName(countryName(a, recipes), countryName(b, recipes)),
    );
    return {
      value: `z:${id}`,
      children: codes.map((cc) => {
        const mine = inside.filter((r) => r.countryCode === cc);
        if (DETAILED_COUNTRIES[cc])
          return { value: `k:${cc}`, children: subdivisionNodes(cc, mine, byName) };
        const named = new Map(mine.flatMap((r) => (r.regionId ? [[r.regionId, r.region!]] : [])));
        const regions = [...named.keys()].sort((a, b) => byName(named.get(a)!, named.get(b)!));
        const rest = regions.length > 0 && mine.some((r) => !r.regionId);
        return {
          value: `k:${cc}`,
          children: [
            ...regions.map((rg) => ({ value: `r:${cc}|${rg}` })),
            ...(rest ? [{ value: `n:${cc}` }] : []),
          ],
        };
      }),
    };
  }).filter((c) => c.children.length > 0);
}

/**
 * A detailed country's branch: its regions, each with its departments, alphabetical in the reading
 * language — those its recipes lie in —, and `n:CC` for its recipes that name none.
 */
function subdivisionNodes(
  cc: string,
  mine: DemoRecipe[],
  byName: (a: string, b: string) => number,
): TreeNode[] {
  const named = new Map<string, string>();
  const under = new Map<string, Set<string>>();
  for (const r of mine) {
    const [top, ...rest] = r.subdivisions ?? [];
    if (!top) continue;
    named.set(top.id, top.name);
    const kids = under.get(top.id) ?? under.set(top.id, new Set()).get(top.id)!;
    for (const s of rest) {
      named.set(s.id, s.name);
      kids.add(s.id);
    }
  }
  const sorted = (ids: Iterable<string>) =>
    [...ids].sort((a, b) => byName(named.get(a)!, named.get(b)!));
  const nodes: TreeNode[] = sorted(under.keys()).map((id) => ({
    value: `s:${id}`,
    children: sorted(under.get(id)!).map((d) => ({ value: `s:${d}` })),
  }));
  return nodes.length > 0 && mine.some((r) => !r.subdivision)
    ? [...nodes, { value: `n:${cc}` }]
    : nodes;
}

/* ===== The allergies a card doesn't enter by hand ===== */

/**
 * The allergies read from a card's key ingredients — what the pantry says each one breaks — so the
 * profile's fourteen allergens are all filters: the slice carries them on the card.
 */
export const BREAKS_ONLY = ["no-molluscs", "no-mustard", "no-lupin", "no-sulphites"] as const;

/** The allergies of `BREAKS_ONLY` a card's key ingredients break. */
export function brokenAllergies(r: DemoRecipe): string[] {
  return BREAKS_ONLY.filter((key) =>
    r.facets.ingredients.some((ref) => pantryStructures[ref]?.breaks?.includes(key)),
  );
}
