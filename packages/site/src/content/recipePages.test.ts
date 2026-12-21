import {
  isPseudo,
  lineKey,
  PSEUDO,
  pseudoWords,
  type IngredientChoice,
  type IngredientGroup,
  type Locale,
} from "@atlas-gourmand/ui";
import { describe, expect, it } from "vitest";
import { recipePages as frTexts } from "./fr/recipePages";
import { dressRecipePages, pseudoRecipePages } from "./recipePageTexts";
import { recipeStructures } from "./data";
import { contentOf } from "./contentOf";
import { adaptRecipe } from "./adapt";
import {
  familyOf,
  hasPage,
  recipePage,
  recipePageStructures,
  type RecipePage,
} from "./recipePages";

/*
 * The recipe pages in every language: the same structure dressed in different words, and the
 * reader's choice followed into each — a rewrite is keyed by the words of the marks of its own
 * language, so the swap must find them in English and in the pseudo-locale as it does in French.
 */

const LOCALES: Locale[] = ["fr", "en", PSEUDO];
const IDS = Object.keys(recipePageStructures);

/** The « [[key|words]] » marks of a text. */
const marksOf = (text: string) =>
  [...text.matchAll(/\[\[([a-z0-9:-]+)\|([^\]]+)\]\]/g)].map(([, key, words]) => ({ key, words }));

/**
 * Whether a mark's key cites a group's line: `group:ref`, or the bare ref when no later group has
 * that ref — where a ref sits in two groups, the later one speaks for it (`choiceSwaps`).
 */
function cites(key: string, groups: IngredientGroup[], g: number, ref: string): boolean {
  if (key === lineKey(groups[g].id, ref)) return true;
  return key === ref && !groups.slice(g + 1).some((o) => o.items.some((i) => i.ref === ref));
}

/** Every alternative that rewrites the steps, with its line's key and what cites the line. */
function rewritingAlternatives(page: RecipePage) {
  return page.ingredients.flatMap((group, g) =>
    group.items.flatMap((line) =>
      (line.alternatives ?? []).flatMap((alt, a) =>
        alt.rewrites
          ? [
              {
                key: lineKey(group.id, line.ref),
                pick: a + 1,
                alt,
                cited: (st: { body: string }) =>
                  marksOf(st.body).filter((m) => cites(m.key, page.ingredients, g, line.ref)),
              },
            ]
          : [],
      ),
    ),
  );
}

/** What doesn't change with the language — ids, refs, quantities, timers, gauges, places. */
function structureOf(page: RecipePage) {
  return {
    id: page.id,
    family: page.family?.lang,
    place: [page.place.lat, page.place.lon],
    postcard: page.postcard ? [page.postcard.image, page.postcard.kind] : null,
    baseServings: page.baseServings,
    ingredients: page.ingredients.map((g) => ({
      id: g.id,
      optional: g.optional,
      hasNote: g.note !== undefined,
      items: g.items.map((i) => ({
        ref: i.ref,
        qty: i.qty,
        unit: i.unit,
        whole: i.whole,
        caliber: i.caliber,
        optional: i.optional,
        words: [i.name, i.prep, i.note, i.comment].map((w) => w !== undefined),
        alternatives: i.alternatives?.map((a) => ({
          ref: a.ref,
          qty: a.qty,
          unit: a.unit,
          sense: a.sense,
          diet: a.diet,
          rewrites: Object.keys(a.rewrites ?? {}).length,
        })),
      })),
    })),
    steps: page.steps.map((s) => ({
      id: s.id,
      needs: s.needs,
      uses: s.cook.uses,
      seconds: s.cook.timer?.seconds,
      tip: s.cook.tip !== undefined,
      cuts: s.cook.cuts?.map((c) => [c.technique, c.gauge]),
    })),
    equipment: page.equipment.map((e) => [e.ref, e.needs, e.fallback !== undefined]),
    techniques: page.techniques,
    prepCuts: Object.entries(page.prepCuts).map(([ref, c]) => [ref, c.technique, c.gauge]),
    changes: page.changes?.length,
  };
}

describe("recipe pages", () => {
  it("have the same structure in every language", () => {
    for (const id of IDS) {
      const fr = structureOf(recipePage(id, "fr"));
      expect(structureOf(recipePage(id, "en")), id).toEqual(fr);
      expect(structureOf(recipePage(id, PSEUDO)), id).toEqual(fr);
    }
  });

  it("are dressed once per locale", () => {
    for (const id of IDS) expect(recipePage(id, "en")).toBe(recipePage(id, "en"));
  });

  it("are written in English", () => {
    const bo = recipePage("pho-bo", "en");
    expect(bo.short).toBe("with beef");
    expect(bo.place.label).toBe("Hanoi");
    expect(bo.ingredients[0].title).toBe("For the broth");
    expect(bo.steps.find((s) => s.id === "broth")?.cook.timer).toEqual({
      seconds: 3 * 3600,
      label: "3 hr",
    });
    expect(bo.prepCuts["beef-shank"].what).toBe("the beef");
    // A declination's words follow its changes: the line it brings, the step it adds.
    const ga = recipePage("pho-ga", "en");
    expect(ga.ingredients[0].items[0]).toMatchObject({
      ref: "chicken",
      name: "free-range chicken",
    });
    expect(ga.steps.map((s) => s.title)).toContain("The chicken");
    expect(ga.steps.find((s) => s.id === "noodles")?.title).toBe("The noodles");
    expect(recipePage("pho-chay", "en").postcard).toBeNull();
  });

  it("dress every string in the pseudo-locale", () => {
    for (const id of IDS) {
      const page = recipePage(id, PSEUDO);
      for (const text of [page.short, page.lead, page.tip, page.story.text, page.place.label])
        expect(isPseudo(text), `${id}: ${text}`).toBe(true);
      for (const st of page.steps) expect(isPseudo(st.body), `${id}: ${st.body}`).toBe(true);
    }
  });

  it("keep a declination's mother as its card names it", () => {
    for (const [id, s] of Object.entries(recipePageStructures)) {
      expect(hasPage(id)).toBe(true);
      const card = recipeStructures.find((r) => r.id === id);
      expect(card?.mother, id).toBe("mother" in s ? s.mother : undefined);
    }
    expect(hasPage("bun-cha")).toBe(false);
  });

  it("have a card that says the dish's French gender (#129)", () => {
    for (const id of IDS) {
      const card = recipeStructures.find((r) => r.id === id);
      expect(card?.gender, id).toMatch(/^[mf]$/);
    }
  });

  it("read a family in a language", () => {
    expect(familyOf("pho-cuon", "en").map((r) => r.id)).toEqual([
      "pho-bo",
      "pho-ga",
      "pho-chay",
      "pho-cuon",
    ]);
    expect(familyOf("pho-cuon", "en")[0].region).toBe("Hanoi");
    expect(familyOf("pho-cuon", "fr")[0].region).toBe("Hanoï");
  });

  it("refuse words with no place in the structure", () => {
    const bo = frTexts["pho-bo"];
    const stray = { ...frTexts, "pho-bo": { ...bo, steps: { ...bo.steps, rest: { body: "…" } } } };
    expect(() => dressRecipePages(recipePageStructures, stray)).toThrow(/no item "rest"/);
    const ga = frTexts["pho-ga"];
    const gone = {
      ...frTexts,
      "pho-ga": { ...ga, ingredients: { ...ga.ingredients, bowls: { items: { egg: {} } } } },
    };
    // The phở gà removes the egg: its words have nowhere to go.
    expect(() => dressRecipePages(recipePageStructures, gone)).toThrow(/no item "egg"/);
  });
});

describe("rewrites", () => {
  for (const locale of LOCALES) {
    it(`are keyed by the words of the marks that cite their line (${locale})`, () => {
      let rewriting = 0;
      for (const id of IDS) {
        const page = recipePage(id, locale);
        for (const { key, alt, cited } of rewritingAlternatives(page)) {
          rewriting++;
          const words = page.steps.flatMap(cited).map((m) => m.words);
          for (const from of Object.keys(alt.rewrites ?? {}))
            expect(words, `${id} › ${key} › ${alt.ref}: « ${from} »`).toContain(from);
        }
      }
      expect(rewriting).toBeGreaterThan(0);
    });

    it(`swap the steps' words when the alternative is picked (${locale})`, () => {
      for (const id of IDS) {
        const page = recipePage(id, locale);
        for (const { key, pick, alt, cited } of rewritingAlternatives(page)) {
          const choice: IngredientChoice = { picks: { [key]: pick }, off: {}, groupsOff: {} };
          const adapted = adaptRecipe(page, choice, contentOf(locale).pantry);
          page.steps.forEach((st, i) => {
            const body = adapted.steps[i].body;
            for (const m of cited(st)) {
              const said = alt.rewrites?.[m.words];
              if (said) expect(body, `${id} › ${st.id}`).toContain(`[[${alt.ref}|${said}]]`);
              expect(body).not.toContain(`[[${m.key}|${m.words}]]`);
            }
          });
        }
      }
    });
  }

  it("read as English in English", () => {
    const bo = recipePage("pho-bo", "en");
    const fishFree = { picks: { "broth:fish-sauce": 1 }, off: {}, groupsOff: {} };
    expect(
      adaptRecipe(bo, fishFree, contentOf("en").pantry).steps.find((s) => s.id === "skim")?.body,
    ).toBe(
      "[[skim|Skim]] regularly: a phở broth is judged by its clarity.\nSeason [[soy-sauce|with the light soy sauce]] only at the end of cooking.",
    );
    const fallback = { picks: { "broth:black-cardamom": 1 }, off: {}, groupsOff: {} };
    expect(adaptRecipe(bo, fallback, contentOf("en").pantry).steps[0].body).toContain(
      "[[cinnamon-stick|the cinnamon]], and [[green-cardamom|the green cardamom]].",
    );
    const cuon = recipePage("pho-cuon", "en");
    const both = {
      picks: { "rolls:fish-sauce": 1, "dipping-sauce:fish-sauce": 1 },
      off: {},
      groupsOff: {},
    };
    const steps = adaptRecipe(cuon, both, contentOf("en").pantry).steps;
    expect(steps.find((s) => s.id === "sauce")?.body).toContain(
      "Add [[soy-sauce|the soy sauce]], the lime juice",
    );
    expect(steps.find((s) => s.id === "beef")?.body).toContain(
      "the minced garlic and [[soy-sauce|the soy sauce]].",
    );
  });

  it("drop the clause of a removed optional in English", () => {
    const cuon = recipePage("pho-cuon", "en");
    const mild = { picks: {}, off: { "dipping-sauce:birds-eye-chili": true }, groupsOff: {} };
    expect(adaptRecipe(cuon, mild, contentOf("en").pantry).steps[0].body).toContain(
      "the lime juice, and the crushed garlic.\nTaste",
    );
  });

  it("are mirrored as a mark's words in the pseudo-locale", () => {
    const pseudo = pseudoRecipePages(frTexts);
    const soy =
      pseudo["pho-bo"].ingredients?.broth.items?.["fish-sauce"].alternatives?.["soy-sauce"];
    expect(soy?.rewrites).toEqual([
      { from: pseudoWords("au nuoc-mâm"), to: pseudoWords("à la sauce soja claire") },
    ]);
    expect(isPseudo(soy?.label ?? "")).toBe(true);
    const fishFree = { picks: { "broth:fish-sauce": 1 }, off: {}, groupsOff: {} };
    const page = dressRecipePages(recipePageStructures, pseudo)["pho-bo"];
    expect(
      adaptRecipe(page, fishFree, contentOf(PSEUDO).pantry).steps.find((s) => s.id === "skim")
        ?.body,
    ).toContain(`[[soy-sauce|${pseudoWords("à la sauce soja claire")}]]`);
  });
});
