import { describe, expect, it } from "vitest";
import {
  CONTENT_SLUGS,
  placeIds,
  recipeData,
  recipeStructures,
} from "@atlas-gourmand/site/content";
import { LANGS } from "@atlas-gourmand/site/paths";
import { publishedSlugs } from "./content.server";
import { recipeHrefs } from "./paths";
import { isPublished, PUBLISHED } from "./published";

/*
 * What the site publishes is the maintainer's choice (`published.ts`), within what the content
 * can serve: a recipe with a page in every language, a declination with its mother.
 */

const cardOf = (id: string) => recipeStructures.find((r) => r.id === id);

describe("the published recipes", () => {
  it("list each recipe once", () => {
    expect(PUBLISHED.length).toBeGreaterThan(0);
    expect(new Set(PUBLISHED).size).toBe(PUBLISHED.length);
  });

  it.each(PUBLISHED)("%s has a card and a page in every language", (id) => {
    expect(cardOf(id), id).toBeDefined();
    for (const lang of LANGS) {
      // The slice the page is built from: it throws for a recipe without a page.
      const data = recipeData(id, lang, { published: isPublished });
      expect(data.card.id).toBe(id);
      expect(data.page.lead, `${id} in ${lang}`).toBeTruthy();
      expect(cardOf(id)?.slugs[lang], `${id}'s slug in ${lang}`).toMatch(
        /^[a-z0-9]+(-[a-z0-9]+)*$/,
      );
    }
  });

  it("publish a declination only with its mother", () => {
    for (const id of PUBLISHED) {
      const mother = cardOf(id)?.mother;
      if (mother) expect(PUBLISHED, `${id} declines ${mother}`).toContain(mother);
    }
  });

  it("each have an address of their own in every language", () => {
    const hrefs = recipeHrefs(publishedSlugs());
    expect(hrefs).toHaveLength(PUBLISHED.length * LANGS.length);
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });

  it("are the site's recipes in its slug table, in the list's order, beside every label, every sheet and their places", () => {
    const slugs = publishedSlugs();
    expect(Object.keys(slugs)).toEqual([
      "recipe",
      "label",
      "ingredients",
      "utensils",
      "gestures",
      "place",
    ]);
    // Every luggage label has its public page.
    expect(slugs.label).toEqual(
      CONTENT_SLUGS.label?.map(({ id, slugs: own }) => ({ id, slugs: own })),
    );
    // The places holding a published recipe, each under its parent, with the content's slugs.
    expect(slugs.place).toEqual(
      placeIds({ published: isPublished }).map((id) =>
        CONTENT_SLUGS.place?.find((p) => p.id === id),
      ),
    );
    for (const tab of ["ingredients", "utensils", "gestures"] as const)
      expect(slugs[tab]).toEqual(
        CONTENT_SLUGS[tab]?.map(({ id, slugs: own }) => ({ id, slugs: own })),
      );
    expect(slugs.recipe?.map((r) => r.id)).toEqual(PUBLISHED);
    for (const { id, slugs: bySlug } of slugs.recipe ?? [])
      expect(bySlug).toEqual(cardOf(id)?.slugs);
  });

  it("name only published recipes in a family", () => {
    for (const id of PUBLISHED)
      for (const lang of LANGS)
        for (const member of recipeData(id, lang, { published: isPublished }).family)
          expect(PUBLISHED, `${id}'s family in ${lang}`).toContain(member.id);
  });
});
