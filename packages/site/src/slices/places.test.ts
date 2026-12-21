import { describe, expect, it } from "vitest";
import { LANGS } from "@atlas-gourmand/ui";
import { contentOf } from "../content/contentOf";
import { homeData } from "./home";
import { exploreData, mapData, placeData, placeIds } from "./places";
import { placeStructuredData } from "./structuredData";
import { recipeData } from "./recipe";
import { placeTrail, recipeBetween, recipeTrail } from "./trail";

const carried = <T>(slice: T): T => JSON.parse(JSON.stringify(slice)) as T;

/** What the site publishes since M05 opened: six laabs, two pães de queijo, the flamiche. */
const PUBLISHED = new Set([
  "laab-ngua",
  "laab-moo",
  "laab-kai",
  "laab-ped",
  "laab-pa",
  "laab-tao-hu",
  "pao-de-queijo",
  "pao-de-queijo-recheado",
  "flamiche-au-maroilles",
]);
const published = (id: string) => PUBLISHED.has(id);

describe("the map's, explore's and the places' slices", () => {
  for (const lang of LANGS)
    it(`are plain data in ${lang}`, () => {
      for (const slice of [
        mapData(lang),
        mapData(lang, { published }),
        exploreData(lang, { published }),
        placeData("FR-59", lang, { published }),
        placeData("FR", lang),
        homeData(lang, { published }),
      ])
        expect(carried(slice)).toEqual(slice);
    });

  it("pins the published recipes alone, on the map and the home's", () => {
    expect(
      mapData("fr", { published })
        .places.map((p) => p.id)
        .sort(),
    ).toEqual([...PUBLISHED].sort());
    expect(homeData("fr", { published }).places).toEqual(mapData("fr", { published }).places);
    const flamiche = mapData("fr", { published }).places.find(
      (p) => p.id === "flamiche-au-maroilles",
    );
    expect(flamiche?.subdivisions?.map((s) => s.id)).toEqual(["FR-HDF", "FR-59"]);
  });

  it("writes a pin's label in its card's language where it isn't the reader's", () => {
    for (const lang of LANGS)
      for (const place of mapData(lang, { published }).places) {
        const card = contentOf(lang).recipes.find((r) => r.id === place.id);
        expect(place.lang, place.id).toBe(card?.lang);
      }
    expect(mapData("en").places.find((p) => p.id === "laab-moo")?.lang).toBe("lo-Latn");
  });

  it("holds the countries of the published recipes in the passport", () => {
    const passport = exploreData("fr", { published });
    expect(passport.badges.map((b) => b.countryCode).sort()).toEqual(["BR", "FR", "LA"]);
    const laos = passport.badges.find((b) => b.countryCode === "LA")!;
    expect(laos.recipes.sort()).toEqual(
      [...PUBLISHED].filter((id) => id.startsWith("laab")).sort(),
    );
    expect(laos.stamp?.country).toBeTruthy();
    expect(passport.detailed).toEqual([{ id: "FR", name: "France" }]);
    expect(passport.zones.map((z) => z.id)).toEqual(
      expect.arrayContaining(["southeast-asia", "south-america", "europe"]),
    );
  });

  it("wears its newest recipe that isn't a declination on a badge", () => {
    const content = contentOf("fr");
    const passport = exploreData("fr", { published, newest: ["laab-pa", "laab-ngua"] });
    const pa = content.recipes.find((r) => r.id === "laab-pa")!;
    const laos = passport.badges.find((b) => b.countryCode === "LA")!;
    if (!pa.mother) expect(laos.ink).toBe(pa.ink);
  });

  it("gives a page to the places holding a published recipe", () => {
    expect(placeIds({ published })).toEqual(["FR", "FR-HDF", "FR-59"]);
    expect(placeIds({ published: () => false })).toEqual([]);
  });

  it("names a place's trail, its rung below and its recipes", () => {
    const nord = placeData("FR-59", "fr", { published })!;
    expect(nord.path.map((p) => p.name)).toEqual(["France", "Hauts-de-France", "Nord"]);
    expect(placeTrail(nord).map((s) => s.label)).toEqual([
      "Accueil",
      "Explorer",
      "France",
      "Hauts-de-France",
      "Nord",
    ]);
    expect(nord.recipes.map((r) => r.id)).toEqual(["flamiche-au-maroilles"]);
    expect(placeData("FR", "fr", { published })!.below).toEqual({
      rung: "regions",
      places: [{ id: "FR-HDF", name: "Hauts-de-France", count: 1 }],
    });
    expect(placeData("FR-HDF", "en", { published })!.below?.rung).toBe("departments");
    expect(placeData("XX", "fr")).toBeUndefined();
  });

  it("describes a place in one sentence that counts its recipes and names them", () => {
    expect(placeData("FR-59", "fr", { published })!.description).toBe(
      "Nord dans le carnet : 1 recette — Flamiche au maroilles.",
    );
    expect(placeData("FR-59", "en", { published })!.description).toBe(
      "Nord in the journal: 1 recipe — Flamiche au maroilles.",
    );
  });

  it("tells a crawler a place's trail and its recipes", () => {
    const nord = placeData("FR-59", "fr", { published })!;
    const at = {
      absolute: (path: string) => `https://example.test${path}`,
      hrefOf: (route: { screen: string; id?: string }) => `/${route.screen}/${route.id ?? ""}`,
    };
    const [trail, list] = placeStructuredData(nord, at) as Array<Record<string, unknown>>;
    expect((trail.itemListElement as Array<{ name: string }>).map((s) => s.name)).toEqual(
      placeTrail(nord).map((s) => s.label),
    );
    expect((trail.itemListElement as Array<{ item: string }>).at(-1)?.item).toBe(
      "https://example.test/place/FR-59",
    );
    expect(list).toMatchObject({
      "@type": "ItemList",
      name: "Nord",
      itemListElement: [{ url: "https://example.test/recipe/flamiche-au-maroilles" }],
    });
  });

  it("runs a recipe's trail through Explorer and its places that have a page", () => {
    const hasPage = (id: string) => placeIds({ published }).includes(id);
    const flamiche = recipeData("flamiche-au-maroilles", "fr", { published });
    expect(recipeTrail(flamiche, recipeBetween(flamiche, hasPage)).map((s) => s.label)).toEqual([
      "Accueil",
      "Explorer",
      "France",
      "Hauts-de-France",
      "Nord",
      "Flamiche au maroilles",
    ]);
    expect(
      recipeBetween(flamiche, hasPage)
        .slice(1)
        .map((s) => s.route),
    ).toEqual([
      { screen: "place", id: "FR" },
      { screen: "place", id: "FR-HDF" },
      { screen: "place", id: "FR-59" },
    ]);
    // A country the journal doesn't detail has no page: the trail names none.
    const laab = recipeData("laab-ngua", "fr", { published });
    expect(recipeTrail(laab, recipeBetween(laab, hasPage)).map((s) => s.label)).toEqual([
      "Accueil",
      "Explorer",
      laab.card.title,
    ]);
  });
});
