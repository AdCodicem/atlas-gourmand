import { describe, expect, it } from "vitest";
import { LANGS } from "@atlas-gourmand/ui";
import { homeData } from "./home";
import { cookData, recipeData } from "./recipe";
import { scriptsOf } from "./scripts";

describe("the scripts a page writes", () => {
  it("are none where the journal's own faces write everything", () => {
    expect(scriptsOf({ title: "Phở bò", native: { name: "Phở bò", lang: "vi" } })).toEqual([]);
    expect(scriptsOf({ title: "Ελληνική σαλάτα" })).toEqual(["greek"]);
  });

  it("are found wherever a string sits, in their stylesheets' order", () => {
    const slice = { a: [{ b: "ส้มตำ" }], c: { d: "비빔밥", e: [["ኢትዮጵያ"]] }, f: 3, g: null };
    expect(scriptsOf(slice)).toEqual(["korean", "thai", "ethiopic"]);
  });

  it("give Han characters to Japanese unless a text is tagged Chinese", () => {
    expect(scriptsOf({ country: "日本", countryLang: "ja" })).toEqual(["japanese"]);
    expect(scriptsOf({ name: "東京" })).toEqual(["japanese"]);
    expect(scriptsOf({ name: "麻婆豆腐", lang: "zh-Hans" })).toEqual(["chinese"]);
    expect(
      scriptsOf([
        { name: "麻婆豆腐", lang: "zh-Hans" },
        { region: "東京", regionLang: "ja" },
      ]),
    ).toEqual(["japanese", "chinese"]);
    // Kana alone are Japanese, whatever else the slice tags.
    expect(scriptsOf({ name: "しょうゆ", lang: "zh-Hans" })).toEqual(["japanese"]);
  });

  for (const lang of LANGS)
    describe(`in ${lang}`, () => {
      it("are read from the journal's slices", () => {
        // The phở's family writes Vietnamese, the journal's own; the som tam writes Thai.
        expect(scriptsOf(recipeData("pho-bo", lang))).toEqual([]);
        expect(scriptsOf(recipeData("som-tam", lang))).toEqual(["thai"]);
        expect(scriptsOf(cookData("som-tam", lang))).toEqual(["thai"]);
        // The home's stamps, Hanoi and Mérida, are Latin; its cards write their dishes' names.
        expect(scriptsOf(homeData(lang, { published: () => false }))).toEqual([]);
        expect(scriptsOf(homeData(lang, { published: (id) => id === "som-tam" }))).toEqual([
          "thai",
        ]);
      });
    });
});
