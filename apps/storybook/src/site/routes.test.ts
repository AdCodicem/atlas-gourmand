import { describe, expect, it } from "vitest";
import { hrefOf, routeOf, type Route } from "./routes";

describe("addresses", () => {
  const pages: Route[] = [
    { screen: "home" },
    { screen: "map" },
    { screen: "profile" },
    { screen: "preferences" },
    { screen: "signin" },
    { screen: "label", id: "golden-pestle" },
    { screen: "recipe", id: "mrouzia-tagine" },
    { screen: "cook", id: "pho-bo" },
    { screen: "encyclopedia", view: { tab: "gestures", item: "julienne" } },
    { screen: "encyclopedia", view: { tab: "ingredients", item: "culantro", section: "buy" } },
  ];

  it("are written in their language's words", () => {
    expect(hrefOf({ screen: "recipe", id: "mrouzia-tagine" }, "fr")).toBe(
      "/fr/recettes/tajine-mrouzia",
    );
    expect(hrefOf({ screen: "recipe", id: "mrouzia-tagine" }, "en")).toBe(
      "/en/recipes/mrouzia-tagine",
    );
    expect(hrefOf({ screen: "profile" }, "en")).toBe("/en/journal");
    expect(hrefOf({ screen: "preferences" }, "fr")).toBe("/fr/carnet/preferences");
    expect(hrefOf({ screen: "label", id: "golden-pestle" }, "fr")).toBe(
      "/fr/etiquettes/pilon-d-or",
    );
    expect(hrefOf({ screen: "label", id: "golden-pestle" }, "en")).toBe("/en/labels/golden-pestle");
    expect(hrefOf(pages[9], "fr")).toBe(
      "/fr/encyclopedie/ingredients/coriandre-longue#ou-le-trouver",
    );
    expect(hrefOf(pages[9], "en")).toBe("/en/encyclopedia/ingredients/culantro#where-to-find");
  });

  it("lead back to their page, in their language", () => {
    for (const lang of ["fr", "en"] as const)
      for (const route of pages) expect(routeOf(hrefOf(route, lang))).toEqual({ route, lang });
  });

  it("send the bare root to the French home page, the x-default", () => {
    expect(routeOf("/")).toEqual({ route: { screen: "home" }, lang: "fr" });
    expect(routeOf("/de/")).toBeUndefined();
  });
});
