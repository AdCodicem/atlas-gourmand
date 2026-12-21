import { describe, expect, it } from "vitest";
import { LANGS } from "@atlas-gourmand/site/paths";
import { readSearchQuery, searchContext, searchResults } from "@atlas-gourmand/site/search";
import { publishedSlugs, searchPage, sheetPage } from "./content.server";
import { TABS } from "./paths";
import { PUBLISHED } from "./published";

describe("the search on the site", () => {
  for (const lang of LANGS)
    describe(`in ${lang}`, () => {
      const { data } = searchPage(lang);
      const ctx = searchContext(data.recipes, () => false, "winter");

      it("lists the published recipes alone, its sheets citing them alone", () => {
        expect(data.recipes.map((r) => r.id).sort()).toEqual([...PUBLISHED].sort());
        for (const sheet of data.sheets)
          for (const id of sheet.recipes) expect(PUBLISHED).toContain(id);
      });

      it("leads every sheet's « Voir les N recettes » to a search that lists N recipes, « Dans le carnet »'s among them", () => {
        for (const tab of TABS)
          for (const { slugs } of publishedSlugs()[tab] ?? []) {
            const page = sheetPage(tab, lang, slugs[lang])!;
            const url = new URL(page.seeAll, "https://atlas-gourmand.invalid");
            expect(url.pathname).toBe(lang === "fr" ? "/fr/recherche" : "/en/search");
            const state = readSearchQuery(url.search, data);
            expect(state.q).toBe(page.data.seeAll);
            const found = searchResults(data, state, ctx).found.map((r) => r.id);
            expect(found.length, page.seeAll).toBe(page.data.mentionCount);
            for (const m of page.data.mentions) expect(found).toContain(m.id);
          }
      });
    });
});
