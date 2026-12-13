import { describe, expect, it } from "vitest";
import { LANGS as UI_LANGS } from "../../ui/src/i18n/i18n";
import { hrefOf, LANGS, langOfPath, routeOf, type Route, type SlugTable } from "./paths";

/** Slugs as the content hands them over: an id, a slug per language. */
const SLUGS: SlugTable = {
  recipe: [{ id: "mrouzia-tagine", slugs: { fr: "tajine-mrouzia", en: "mrouzia-tagine" } }],
  label: [{ id: "golden-pestle", slugs: { fr: "pilon-d-or", en: "golden-pestle" } }],
  ingredients: [{ id: "culantro", slugs: { fr: "coriandre-longue", en: "culantro" } }],
  gestures: [{ id: "julienne", slugs: { fr: "julienne", en: "julienne" } }],
};

const pages: Route[] = [
  { screen: "home" },
  { screen: "map" },
  { screen: "convert" },
  { screen: "encyclopedia" },
  { screen: "profile" },
  { screen: "preferences" },
  { screen: "signin" },
  { screen: "label", id: "golden-pestle" },
  { screen: "recipe", id: "mrouzia-tagine" },
  { screen: "cook", id: "mrouzia-tagine" },
  { screen: "encyclopedia", view: { tab: "gestures", item: "julienne" } },
  { screen: "encyclopedia", view: { tab: "ingredients", item: "culantro", section: "buy" } },
];

describe("addresses", () => {
  it("speak the design system's languages", () => {
    expect(LANGS).toEqual(UI_LANGS);
  });

  it("are written in their language's words, with no slash at the end", () => {
    expect(hrefOf({ screen: "home" }, "fr")).toBe("/fr");
    expect(hrefOf({ screen: "home" }, "en")).toBe("/en");
    expect(hrefOf({ screen: "map" }, "fr")).toBe("/fr/carte");
    expect(hrefOf({ screen: "encyclopedia" }, "en")).toBe("/en/encyclopedia");
    expect(hrefOf({ screen: "preferences" }, "fr")).toBe("/fr/carnet/preferences");
    expect(hrefOf({ screen: "recipe", id: "mrouzia-tagine" }, "fr", SLUGS)).toBe(
      "/fr/recettes/tajine-mrouzia",
    );
    expect(hrefOf({ screen: "cook", id: "mrouzia-tagine" }, "en", SLUGS)).toBe(
      "/en/recipes/mrouzia-tagine/cook",
    );
    expect(hrefOf(pages[11], "fr", SLUGS)).toBe(
      "/fr/encyclopedie/ingredients/coriandre-longue#ou-le-trouver",
    );
    for (const lang of LANGS)
      for (const route of pages) expect(hrefOf(route, lang, SLUGS)).not.toMatch(/\/(#|$)/);
  });

  it("lead back to their page, in their language", () => {
    for (const lang of LANGS)
      for (const route of pages)
        expect(routeOf(hrefOf(route, lang, SLUGS), SLUGS)).toEqual({ route, lang });
  });

  it("write a slug the content doesn't have as the id, and find nothing behind it", () => {
    expect(hrefOf({ screen: "recipe", id: "pho-bo" }, "fr")).toBe("/fr/recettes/pho-bo");
    expect(routeOf("/fr/recettes/pho-bo")).toBeUndefined();
    expect(routeOf("/fr/recettes/pho-bo", SLUGS)).toBeUndefined();
  });

  it("send the bare root to the French home page, the x-default", () => {
    expect(routeOf("/")).toEqual({ route: { screen: "home" }, lang: "fr" });
    expect(routeOf("/de")).toBeUndefined();
    expect(routeOf("/fr/nulle-part")).toBeUndefined();
  });

  it("read a trailing slash as if it weren't there", () => {
    expect(routeOf("/fr/")).toEqual({ route: { screen: "home" }, lang: "fr" });
    expect(routeOf("/en/map/")).toEqual({ route: { screen: "map" }, lang: "en" });
  });

  it("say their language from the first segment alone, French otherwise", () => {
    expect(langOfPath("/en/recipes/pho-bo")).toBe("en");
    expect(langOfPath("/fr")).toBe("fr");
    expect(langOfPath("/")).toBe("fr");
    expect(langOfPath("/de/")).toBe("fr");
  });
});
