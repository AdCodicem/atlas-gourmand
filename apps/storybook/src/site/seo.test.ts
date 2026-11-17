import { describe, expect, it } from "vitest";
import { PSEUDO, isPseudo, type JsonLd } from "@atlas-gourmand/ui";
import {
  alternates,
  homeStructuredData,
  RECIPE_PHOTOS,
  recipeListStructuredData,
  recipePhoto,
  recipeStructuredData,
  recipeTrail,
} from "./seo";
import { ORIGIN } from "./routes";

/*
 * What a page tells a search engine is written in the page's language — names, steps, quantities,
 * URLs — and names the page's versions in the other languages.
 */

const recipeOf = (data: JsonLd[]) => data.find((d) => d["@type"] === "Recipe")!;
const trailOf = (data: JsonLd[]) => data.find((d) => d["@type"] === "BreadcrumbList")!;
const crumbs = (data: JsonLd[]) =>
  (trailOf(data).itemListElement as Array<{ name: string; item?: string }>).map((c) => c.name);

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

describe("a recipe's structured data", () => {
  it("stays as the French journal writes it", () => {
    const data = recipeStructuredData("pho-bo", "fr");
    const recipe = recipeOf(data);
    expect(recipe.inLanguage).toBe("fr");
    expect(recipe.url).toBe(`${ORIGIN}/fr/recettes/pho-bo`);
    expect(recipe.recipeIngredient).toContain("2 citrons verts");
    expect(crumbs(data)).toEqual(["Accueil", "Việt Nam", "Phở bò"]);
    // The French default is what the callers that pass no locale get.
    expect(recipeStructuredData("pho-bo")).toEqual(data);
  });

  it("is written in English on the English page", () => {
    const data = recipeStructuredData("pho-bo", "en");
    const recipe = recipeOf(data);
    expect(recipe.inLanguage).toBe("en");
    expect(recipe.url).toBe(`${ORIGIN}/en/recipes/pho-bo`);
    expect(recipe.description).toBe("Beef noodle soup, an early-morning broth of spices");
    expect(recipe.recipeIngredient).toContain("2 limes");
    expect(recipe.recipeCategory).toBe("Soup");
    expect(recipe.keywords).toBe("Comfort food");
    expect(JSON.stringify(recipe.recipeInstructions)).not.toMatch(/\[\[|\]\]|\{\{/);
    expect(crumbs(data)).toEqual(["Home", "Việt Nam", "Phở bò"]);
    expect(trailOf(data).itemListElement).toContainEqual(
      expect.objectContaining({ item: `${ORIGIN}/en/explore` }),
    );
  });

  it("follows the trail the page shows", () => {
    expect(recipeTrail("mrouzia-tagine", "en")).toEqual([
      { label: "Home", href: "/en/" },
      { label: "Morocco", href: "/en/explore" },
      { label: "Mrouzia tagine", lang: undefined },
    ]);
  });

  it("is mirrored in the pseudo-locale, in French", () => {
    const recipe = recipeOf(recipeStructuredData("pho-bo", PSEUDO));
    expect(recipe.inLanguage).toBe("fr");
    expect(isPseudo(String(recipe.description))).toBe(true);
  });
});

describe("the other pages", () => {
  it("describes the site in the home page's language", () => {
    const [fr] = homeStructuredData("fr");
    const [en] = homeStructuredData("en");
    expect(fr).toMatchObject({ inLanguage: "fr", url: `${ORIGIN}/fr/` });
    expect(fr.description).toBe("Carnet de recettes du monde");
    expect(en).toMatchObject({ inLanguage: "en", url: `${ORIGIN}/en/` });
    expect(en.description).not.toBe(fr.description);
  });

  it("lists recipes at their addresses in the page's language", () => {
    const [list] = recipeListStructuredData(["mrouzia-tagine"], "Recipes", "en");
    expect(list.itemListElement).toEqual([
      expect.objectContaining({ url: `${ORIGIN}/en/recipes/mrouzia-tagine` }),
    ]);
  });
});

describe("dish photos", () => {
  it("are described in every language", () => {
    for (const id of Object.keys(RECIPE_PHOTOS)) {
      const fr = recipePhoto(id, "fr")!;
      const en = recipePhoto(id, "en")!;
      expect(fr.alt).toBe(RECIPE_PHOTOS[id].alt);
      expect(en.alt).toBeTruthy();
      expect(en.alt).not.toBe(fr.alt);
      expect({ ...en, alt: fr.alt }).toEqual(fr);
    }
  });

  it("are absent where the demo has none", () => {
    expect(recipePhoto("moussaka", "en")).toBeUndefined();
  });
});
