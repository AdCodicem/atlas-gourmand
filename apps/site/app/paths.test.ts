import { describe, expect, it } from "vitest";
import type { SlugTable } from "@atlas-gourmand/site/paths";
import { cookPath, prerenderPaths, recipeHrefs, recipePath } from "./paths";
import { PUBLISHED } from "./published";

/** Every published recipe at a slug of its own in each language, unlike its id. */
const SLUGS: SlugTable = {
  recipe: PUBLISHED.map((id) => ({ id, slugs: { fr: `${id}-fr`, en: `${id}-en` } })),
};

describe("paths", () => {
  it("prerenders every page in both languages, the published recipes, their cooking modes, and the 404 page", () => {
    expect(prerenderPaths(SLUGS)).toEqual([
      "/fr",
      "/en",
      "/fr/carte",
      "/en/map",
      "/fr/explorer",
      "/en/explore",
      "/fr/encyclopedie",
      "/en/encyclopedia",
      "/fr/conversions",
      "/en/conversions",
      "/fr/mentions-legales",
      "/en/legal-notice",
      ...PUBLISHED.flatMap((id) => [`/fr/recettes/${id}-fr`, `/en/recipes/${id}-en`]),
      ...PUBLISHED.flatMap((id) => [
        `/fr/recettes/${id}-fr/en-cuisine`,
        `/en/recipes/${id}-en/cook`,
      ]),
      "/404",
    ]);
  });

  it("writes a recipe's route with its slug a parameter, in each language's words", () => {
    expect(recipePath("fr")).toBe("fr/recettes/:slug");
    expect(recipePath("en")).toBe("en/recipes/:slug");
  });

  it("writes a recipe's cooking mode's route under its page's, in each language's words", () => {
    expect(cookPath("fr")).toBe("fr/recettes/:slug/en-cuisine");
    expect(cookPath("en")).toBe("en/recipes/:slug/cook");
  });

  it("refuses a published recipe without its slug in a language, rather than take its id", () => {
    const [first, ...rest] = SLUGS.recipe ?? [];
    expect(() =>
      recipeHrefs({ recipe: [{ id: first.id, slugs: { fr: "som-tam", en: "" } }, ...rest] }),
    ).toThrow(/no slug in en/);
    expect(() => recipeHrefs({ recipe: rest })).toThrow(new RegExp(first.id));
  });
});
