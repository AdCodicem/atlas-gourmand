import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { I18nextProvider } from "react-i18next";
import { createInstance } from "i18next";
import { describe, expect, it } from "vitest";
import "@atlas-gourmand/ui/catalogs";
import { addUiResources, BASE_OPTIONS, type Lang } from "@atlas-gourmand/ui";
import { recipeCatalogs, siteCatalogs } from "../catalogs";
import { recipeData } from "../slices/recipe";
import { Recipe } from "./Recipe";

/*
 * The family line under a recipe's lead is whole sentences (#106): the sisters as the reader's
 * grammar writes a list, the line's order in its catalog keys, the elision before the mother's name
 * from `Grammar`.
 */

/** The text of a recipe page's family line, rendered in a language. */
function familyLine(id: string, lang: Lang): string {
  const i18n = createInstance({
    ...BASE_OPTIONS,
    lng: lang,
    ns: ["site", "recipe"],
    defaultNS: "site",
    resources: { [lang]: { site: siteCatalogs[lang], recipe: recipeCatalogs[lang] } },
  });
  i18n.init();
  addUiResources(i18n);
  const html = renderToStaticMarkup(
    createElement(
      I18nextProvider,
      { i18n },
      createElement(Recipe, { data: recipeData(id, lang), onStamp: () => {} }),
    ),
  );
  const nav = /<nav[^>]*aria-label="[^"]*"[^>]*>([\s\S]*?)<\/nav>/.exec(html.split("</h1>")[1]);
  return (nav?.[1] ?? "")
    .replace(/<[^>]+>/g, "")
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

describe("the family line", () => {
  it("lists a mother's daughters as French writes a list", () => {
    expect(familyLine("pho-bo", "fr")).toBe(
      "Se décline aussi en Phở gà (au poulet), Phở chay (végétarien) et Phở cuốn (en rouleaux).",
    );
  });

  it("lists them as English writes a list", () => {
    expect(familyLine("pho-bo", "en")).toBe(
      "Also comes as Phở gà (with chicken), Phở chay (vegetarian), and Phở cuốn (in rolls).",
    );
  });

  it("names the mother on a daughter, then her sisters, in French", () => {
    expect(familyLine("pho-ga", "fr")).toBe(
      "Une déclinaison du Phở bò — au poulet. Ses sœurs : Phở chay (végétarien) et Phở cuốn (en rouleaux).",
    );
  });

  it("names the mother on a daughter, then her sisters, in English", () => {
    expect(familyLine("pho-ga", "en")).toBe(
      "A variation on Phở bò — with chicken. Its sisters: Phở chay (vegetarian) and Phở cuốn (in rolls).",
    );
  });
});
