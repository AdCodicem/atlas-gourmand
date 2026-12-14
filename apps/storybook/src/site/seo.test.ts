import { describe, expect, it } from "vitest";
import { alternates, recipeListStructuredData } from "./seo";
import { ORIGIN } from "./routes";

/*
 * What the mockup's pages tell a search engine beyond a recipe's and the home page's structured
 * data (`@atlas-gourmand/site`'s): the page's versions in the other languages, a page's list of
 * recipes.
 */

describe("alternates", () => {
  it("names a page in every language, the French as the default", () => {
    expect(alternates({ screen: "recipe", id: "mrouzia-tagine" })).toEqual([
      { hreflang: "fr", href: `${ORIGIN}/fr/recettes/tajine-mrouzia` },
      { hreflang: "en", href: `${ORIGIN}/en/recipes/mrouzia-tagine` },
      { hreflang: "x-default", href: `${ORIGIN}/fr/recettes/tajine-mrouzia` },
    ]);
  });

  it("works for any page, absolute", () => {
    const links = alternates({ screen: "map" });
    expect(links.map((l) => l.hreflang)).toEqual(["fr", "en", "x-default"]);
    expect(links.map((l) => l.href)).toEqual([
      `${ORIGIN}/fr/carte`,
      `${ORIGIN}/en/map`,
      `${ORIGIN}/fr/carte`,
    ]);
  });
});

describe("a page's list of recipes", () => {
  it("lists recipes at their addresses in the page's language", () => {
    const [list] = recipeListStructuredData(["mrouzia-tagine"], "Recipes", "en");
    expect(list.itemListElement).toEqual([
      expect.objectContaining({ url: `${ORIGIN}/en/recipes/mrouzia-tagine` }),
    ]);
  });
});
