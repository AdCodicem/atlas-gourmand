import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { I18nextProvider } from "react-i18next";
import { createInstance } from "i18next";
import { describe, expect, it } from "vitest";
import "@atlas-gourmand/ui/catalogs";
import { addUiResources, BASE_OPTIONS, type Lang } from "@atlas-gourmand/ui";
import { recipeCatalogs, siteCatalogs } from "../catalogs";
import { recipeData, type RecipeData } from "../slices/recipe";
import { Recipe } from "./Recipe";

/*
 * The family line under a recipe's lead is whole sentences (#106): the sisters as the reader's
 * grammar writes a list, the line's order in its catalog keys, the elision before the mother's name
 * from `Grammar`.
 */

/** A recipe page rendered in a language, from its slice. */
function render(data: RecipeData, lang: Lang): string {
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
    createElement(I18nextProvider, { i18n }, createElement(Recipe, { data, onStamp: () => {} })),
  );
  return html.replace(/&#x27;/g, "'");
}

/** The text of a recipe page's family line, rendered in a language. */
function familyLine(id: string, lang: Lang): string {
  const html = render(recipeData(id, lang), lang);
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

  it("elides every sentence before a family's or a mother's name that starts with a vowel", () => {
    // The phở gà's page, its family renamed: « ossobuco » takes « de l' » and « à l' ».
    const data = JSON.parse(
      JSON.stringify(recipeData("pho-ga", "fr"))
        .replace(/Phở bò/g, "Ossobuco")
        .replace(/phở/g, "ossobuco"),
    ) as RecipeData;
    const html = render(data, "fr");
    expect(html).toContain('aria-label="La famille de l\'ossobuco"');
    expect(html).toContain('aria-label="La famille de l\'ossobuco, en vignettes"');
    expect(html).toContain("Une déclinaison de l'");
    expect(html).toMatch(/Ce qui change par rapport à l'<span[^>]*>ossobuco</);
    expect(html).toMatch(/La famille de l'<span[^>]*>ossobuco</);
    expect(html).not.toMatch(/ du <span[^>]*>ossobuco|au <span[^>]*>ossobuco/);
  });

  /** The phở gà's page, its family renamed after a feminine dish: « flamiche ». */
  const feminine = (lang: Lang) => {
    const data = recipeData("pho-ga", lang);
    const renamed = JSON.parse(
      JSON.stringify(data)
        .replace(/Phở bò/g, "Flamiche")
        .replace(/phở/g, "flamiche"),
    ) as RecipeData;
    return {
      ...renamed,
      familyName: { ...renamed.familyName!, gender: "f" as const },
      mother: { ...renamed.mother!, gender: "f" as const },
    };
  };

  it("agrees every sentence before a feminine family's or mother's name in French (#129)", () => {
    const html = render(feminine("fr"), "fr");
    expect(html).toContain('aria-label="La famille de la flamiche"');
    expect(html).toContain('aria-label="La famille de la flamiche, en vignettes"');
    expect(html).toMatch(/Une déclinaison de la <a[^>]*>Flamiche</);
    expect(html).toMatch(/Ce qui change par rapport à la <span[^>]*>flamiche</);
    expect(html).toMatch(/La famille de la <span[^>]*>flamiche</);
    expect(html).not.toMatch(/ du <|au <span|famille du /);
  });

  it("writes the same sentences for a feminine dish in English", () => {
    const html = render(feminine("en"), "en");
    expect(html).toContain('aria-label="The flamiche family"');
    expect(html).toContain('aria-label="The flamiche family, in thumbnails"');
    expect(html).toMatch(/A variation on <a[^>]*>Flamiche</);
    expect(html).toMatch(/What changes from <span[^>]*>flamiche</);
  });

  it("carries the mother's gender in the slice", () => {
    const data = recipeData("pho-ga", "fr");
    expect(data.familyName?.gender).toBe("m");
    expect(data.mother?.gender).toBe("m");
  });
});
