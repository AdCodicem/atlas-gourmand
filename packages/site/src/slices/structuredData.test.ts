import { describe, expect, it } from "vitest";
import { PSEUDO, isPseudo, type JsonLd } from "@atlas-gourmand/ui";
import { CONTENT_SLUGS } from "../content/slugs";
import { dishSketch, dishSketchIds } from "../content/dishSketches";
import { hrefOf } from "../paths";
import { encyclopediaIndexData, sheetData } from "./encyclopedia";
import { homeData } from "./home";
import { recipeData } from "./recipe";
import {
  encyclopediaIndexStructuredData,
  homeStructuredData,
  recipeStructuredData,
  sheetStructuredData,
  type SiteAddresses,
} from "./structuredData";
import { indexTrail, recipeTrail, sheetTrail, type TrailStep } from "./trail";

/*
 * What a page tells a search engine is written from its slice, in the page's language — names,
 * steps, quantities, URLs.
 */

const ORIGIN = "https://atlas-gourmand.example";
const at: SiteAddresses = {
  absolute: (path) => new URL(path, ORIGIN).href,
  hrefOf: (route, lang) => hrefOf(route, lang, CONTENT_SLUGS),
};
/** The mockup's trail: the country between home and the dish. */
const between = (country: string): TrailStep[] => [
  { label: country, route: { screen: "explore" } },
];

const recipeOf = (data: JsonLd[]) => data.find((d) => d["@type"] === "Recipe")!;
const trailOf = (data: JsonLd[]) => data.find((d) => d["@type"] === "BreadcrumbList")!;
const crumbs = (data: JsonLd[]) =>
  (trailOf(data).itemListElement as Array<{ name: string; item?: string }>).map((c) => c.name);

describe("a recipe's structured data", () => {
  it("stays as the French journal writes it", () => {
    const slice = recipeData("pho-bo", "fr");
    const data = recipeStructuredData(slice, at, between(slice.card.country));
    const recipe = recipeOf(data);
    expect(recipe.inLanguage).toBe("fr");
    expect(recipe.url).toBe(`${ORIGIN}/fr/recettes/pho-bo`);
    expect(recipe.recipeIngredient).toContain("2 citrons verts");
    expect(crumbs(data)).toEqual(["Accueil", "Viêt Nam", "Phở bò"]);
  });

  it("is written in English on the English page", () => {
    const slice = recipeData("pho-bo", "en");
    const data = recipeStructuredData(slice, at, between(slice.card.country));
    const recipe = recipeOf(data);
    expect(recipe.inLanguage).toBe("en");
    expect(recipe.url).toBe(`${ORIGIN}/en/recipes/pho-bo`);
    expect(recipe.description).toBe("Beef noodle soup, an early-morning broth of spices");
    expect(recipe.recipeIngredient).toContain("2 limes");
    expect(recipe.recipeCategory).toBe("Soup");
    expect(recipe.keywords).toBe("Comfort food");
    expect(JSON.stringify(recipe.recipeInstructions)).not.toMatch(/\[\[|\]\]|\{\{/);
    expect(crumbs(data)).toEqual(["Home", "Vietnam", "Phở bò"]);
    expect(trailOf(data).itemListElement).toContainEqual(
      expect.objectContaining({ item: `${ORIGIN}/en/explore` }),
    );
  });

  it("follows the trail the page shows — home and the dish, the app's steps between", () => {
    const slice = recipeData("som-tam", "en");
    expect(recipeTrail(slice)).toEqual([
      { label: "Home", route: { screen: "home" } },
      { label: "Som tam", lang: "th-Latn" },
    ]);
    expect(recipeTrail(slice, between(slice.card.country))).toEqual([
      { label: "Home", route: { screen: "home" } },
      { label: "Thailand", route: { screen: "explore" } },
      { label: "Som tam", lang: "th-Latn" },
    ]);
    expect(crumbs(recipeStructuredData(slice, at))).toEqual(["Home", "Som tam"]);
  });

  it("is mirrored in the pseudo-locale, in French", () => {
    const recipe = recipeOf(recipeStructuredData(recipeData("pho-bo", PSEUDO), at));
    expect(recipe.inLanguage).toBe("fr");
    expect(isPseudo(String(recipe.description))).toBe(true);
  });
});

describe("the home page's", () => {
  it("describes the site in the page's language", () => {
    const [fr] = homeStructuredData(homeData("fr"), at);
    const [en] = homeStructuredData(homeData("en"), at);
    expect(fr).toMatchObject({ inLanguage: "fr", url: `${ORIGIN}/fr` });
    expect(fr.description).toBe("Carnet de recettes du monde");
    expect(en).toMatchObject({ inLanguage: "en", url: `${ORIGIN}/en` });
    expect(en.description).not.toBe(fr.description);
  });

  it("lists the recipes it shows, each at its page, in its order", () => {
    const newest = ["som-tam", "pho-bo"];
    const data = homeData("en", { published: (id) => newest.includes(id), newest });
    const [, list] = homeStructuredData(data, at);
    expect(list).toMatchObject({
      "@type": "ItemList",
      numberOfItems: 2,
      itemListElement: [
        {
          position: 1,
          name: "Som tam",
          url: `${ORIGIN}${at.hrefOf({ screen: "recipe", id: "som-tam" }, "en")}`,
        },
        {
          position: 2,
          name: "Phở bò",
          url: `${ORIGIN}${at.hrefOf({ screen: "recipe", id: "pho-bo" }, "en")}`,
        },
      ],
    });
  });

  it("lists nothing when nothing is published", () => {
    expect(homeStructuredData(homeData("fr", { published: () => false }), at)).toHaveLength(1);
  });
});

describe("dish sketches", () => {
  it("are described in every language", () => {
    for (const id of dishSketchIds()) {
      const fr = dishSketch(id, "fr")!;
      const en = dishSketch(id, "en")!;
      expect(fr.alt).toBeTruthy();
      expect(en.alt).toBeTruthy();
      expect(en.alt).not.toBe(fr.alt);
      expect({ ...en, alt: fr.alt }).toEqual(fr);
    }
  });

  it("are absent where the demo has none", () => {
    expect(dishSketch("moussaka", "en")).toBeUndefined();
  });
});

describe("the encyclopedia's trail", () => {
  it("goes from home to the tab, then the sheet — the encyclopedia itself is no page", () => {
    const sheet = sheetData("ingredients", "culantro", "fr")!;
    expect(sheetTrail(sheet)).toEqual([
      { label: "Accueil", route: { screen: "home" } },
      { label: "Ingrédients", route: { screen: "encyclopedia", view: { tab: "ingredients" } } },
      { label: "Coriandre longue", lang: undefined },
    ]);
    expect(crumbs(sheetStructuredData(sheet, at))).toEqual([
      "Accueil",
      "Ingrédients",
      "Coriandre longue",
    ]);
    const index = encyclopediaIndexData("utensils", "en");
    expect(indexTrail(index)).toEqual([
      { label: "Home", route: { screen: "home" } },
      { label: "Utensils" },
    ]);
    expect(crumbs(encyclopediaIndexStructuredData(index, at))).toEqual(["Home", "Utensils"]);
  });
});
