import { describe, expect, it } from "vitest";
import type { SlugTable } from "@atlas-gourmand/site/paths";
import {
  CHECKED_PATHS,
  cookPath,
  prerenderPaths,
  recipeHrefs,
  recipePath,
  sheetHrefs,
  sheetPath,
  tabOfPath,
  tabPath,
} from "./paths";
import { PUBLISHED } from "./published";

/** Every published recipe at a slug of its own in each language, unlike its id. */
const SLUGS: SlugTable = {
  recipe: PUBLISHED.map((id) => ({ id, slugs: { fr: `${id}-fr`, en: `${id}-en` } })),
  ingredients: [{ id: "culantro", slugs: { fr: "coriandre-longue", en: "culantro" } }],
  gestures: [{ id: "skim", slugs: { fr: "ecumer", en: "skimming" } }],
  label: [{ id: "golden-pestle", slugs: { fr: "pilon-d-or", en: "golden-pestle" } }],
};

describe("paths", () => {
  it("prerenders every page in both languages — the search, the shopping page, the journal's and the account's included —, the encyclopedia's tabs and sheets, the labels' public pages, the published recipes, their cooking modes, and the 404 page", () => {
    expect(prerenderPaths(SLUGS)).toEqual([
      "/fr",
      "/en",
      "/fr/carte",
      "/en/map",
      "/fr/explorer",
      "/en/explore",
      "/fr/conversions",
      "/en/conversions",
      "/fr/recherche",
      "/en/search",
      "/fr/courses",
      "/en/shopping",
      "/fr/mentions-legales",
      "/en/legal-notice",
      "/fr/confidentialite",
      "/en/privacy",
      "/fr/carnet",
      "/en/journal",
      "/fr/carnet/preferences",
      "/en/journal/preferences",
      "/fr/carnet/etiquettes",
      "/en/journal/labels",
      "/fr/carnet/compte",
      "/en/journal/account",
      "/fr/connexion",
      "/en/sign-in",
      "/fr/inscription",
      "/en/sign-up",
      "/fr/connexion/mot-de-passe",
      "/en/sign-in/password",
      "/fr/connexion/nouveau-mot-de-passe",
      "/en/sign-in/new-password",
      "/fr/connexion/confirmation",
      "/en/sign-in/confirm",
      "/fr/encyclopedie/ingredients",
      "/en/encyclopedia/ingredients",
      "/fr/encyclopedie/ustensiles",
      "/en/encyclopedia/utensils",
      "/fr/encyclopedie/gestes",
      "/en/encyclopedia/techniques",
      "/fr/encyclopedie/ingredients/coriandre-longue",
      "/en/encyclopedia/ingredients/culantro",
      "/fr/encyclopedie/gestes/ecumer",
      "/en/encyclopedia/techniques/skimming",
      "/fr/etiquettes/pilon-d-or",
      "/en/labels/golden-pestle",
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

  it("writes the encyclopedia's routes, a tab's and its sheets', in each language's words", () => {
    expect(tabPath("utensils", "fr")).toBe("fr/encyclopedie/ustensiles");
    expect(sheetPath("gestures", "en")).toBe("en/encyclopedia/techniques/:slug");
  });

  it("names the pages whose form sends an email, each prerendered: the check for robots runs there", () => {
    expect([...CHECKED_PATHS]).toEqual([
      "/fr/inscription",
      "/en/sign-up",
      "/fr/connexion/mot-de-passe",
      "/en/sign-in/password",
      "/fr/connexion/confirmation",
      "/en/sign-in/confirm",
    ]);
    const pages = prerenderPaths(SLUGS);
    for (const path of CHECKED_PATHS) expect(pages).toContain(path);
  });

  it("reads the tab a request is for from its address, its data's included", () => {
    expect(tabOfPath("/fr/encyclopedie/gestes", "fr")).toBe("gestures");
    expect(tabOfPath("/en/encyclopedia/techniques/skimming.data", "en")).toBe("gestures");
    expect(tabOfPath("/en/encyclopedia/utensils.data", "en")).toBe("utensils");
    expect(tabOfPath("/fr/encyclopedie", "fr")).toBeUndefined();
    expect(tabOfPath("/fr/carte", "fr")).toBeUndefined();
  });

  it("refuses a sheet without its slug in a language, rather than take its id", () => {
    expect(() => sheetHrefs({ utensils: [{ id: "krok", slugs: { fr: "krok", en: "" } }] })).toThrow(
      /utensils\/krok.*no slug in en/,
    );
  });

  it("refuses a published recipe without its slug in a language, rather than take its id", () => {
    const [first, ...rest] = SLUGS.recipe ?? [];
    expect(() =>
      recipeHrefs({ recipe: [{ id: first.id, slugs: { fr: "som-tam", en: "" } }, ...rest] }),
    ).toThrow(/no slug in en/);
    expect(() => recipeHrefs({ recipe: rest })).toThrow(new RegExp(first.id));
  });
});
