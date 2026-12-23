import { describe, expect, it } from "vitest";
import { earnedLabels, labelStates, LABEL_IDS } from "../labels";
import { emptyJournal, mergeJournals, type History } from "../journal";
import { labelFacts, labelStructures, recipeGestures } from "./labels";
import { contentOf } from "./contentOf";
import { journalPageData, labelData } from "../slices/journal";

const facts = labelFacts();

/** A journal that stamped these recipes, a month apart from January. */
const stamped = (ids: string[], history?: Partial<History>) => ({
  ...emptyJournal(),
  cooked: ids.map((id, k) => ({ id, date: `2026-${String(k + 1).padStart(2, "0")}-01` })),
  history: { ...emptyJournal().history, ...history },
});

describe("the labels' structures", () => {
  it("lists twenty-one labels, four of them secret, with a slug per language", () => {
    expect(labelStructures.map((l) => l.id)).toEqual([...LABEL_IDS]);
    expect(labelStructures.filter((l) => l.secret)).toHaveLength(4);
    for (const l of labelStructures) expect(l.slugs.fr && l.slugs.en).toBeTruthy();
  });

  it("have each their picture, cut out at the ratio of their shape", () => {
    const ratio = { round: 1, oval: 1.45, rect: 1.5, tall: 0.78 };
    for (const l of labelStructures) {
      const picture = l.picture as { src: string; width: number; height: number; srcSet: string };
      expect(picture?.src, l.id).toContain(`labels/${l.id}.webp`);
      expect(picture.width / picture.height, l.id).toBeCloseTo(ratio[l.shape], 1);
      expect(picture.srcSet, l.id).toMatch(/-240\.webp 240w, .*-480\.webp 480w, /);
    }
  });

  it("have their words in both languages, a hint for the secret ones", () => {
    for (const lang of ["fr", "en"] as const)
      for (const l of contentOf(lang).labels) {
        expect(l.title && l.cond && l.done && l.lede, `${lang} ${l.id}`).toBeTruthy();
        if (l.secret) expect(l.hint, `${lang} ${l.id}`).toBeTruthy();
      }
  });
});

describe("the labels' rules", () => {
  it("read a recipe's gestures from its page and from the gesture sheets", () => {
    expect(recipeGestures("som-tam")).toContain("pound");
    expect(recipeGestures("pho-bo")).toEqual(expect.arrayContaining(["cook", "cut"]));
  });

  it("earn a label at the stamp that reaches it, through that recipe", () => {
    const journal = stamped(["pho-bo", "bun-cha", "mole-poblano", "bibimbap", "som-tam", "kimchi"]);
    const states = labelStates(journal, facts);
    expect(states.find((s) => s.id === "first-departure")!.earned).toEqual({
      date: "2026-01-01",
      via: { kind: "recipe", id: "pho-bo" },
    });
    // Viêt Nam, Mexico, South Korea, Thailand: the fifth country isn't there yet.
    expect(states.find((s) => s.id === "five-ports")!.progress).toEqual({ n: 4, of: 5 });
    expect(states.find((s) => s.id === "golden-pestle")!.earned?.via).toEqual({
      kind: "recipe",
      id: "som-tam",
    });
  });

  it("let the grand tour be earned on the five inhabited continents", () => {
    const journal = stamped([
      "pho-bo",
      "mrouzia-tagine",
      "mole-poblano",
      "cacio-e-pepe",
      "poisson-cru",
    ]);
    const tour = labelStates(journal, facts).find((s) => s.id === "grand-tour")!;
    expect(tour.earned).toEqual({ date: "2026-05-01", via: { kind: "recipe", id: "poisson-cru" } });
  });

  it("count the sheets opened, and the plants among them", () => {
    const sheets = ["star-anise", "cilantro", "culantro", "fish-sauce"].map((id) => ({
      tab: "ingredients" as const,
      id,
      date: "2026-02-01",
    }));
    const states = labelStates(stamped([], { sheets }), facts);
    expect(states.find((s) => s.id === "bookworm")!.progress).toEqual({ n: 4, of: 10 });
    expect(states.find((s) => s.id === "herbalist")!.progress.n).toBeLessThan(4);
  });

  it("count nothing on a blank journal, nor a stamp of a recipe the facts don't know", () => {
    expect(earnedLabels(labelStates(emptyJournal(), facts))).toEqual([]);
    const unpublished = labelFacts((id) => id !== "pho-bo");
    expect(earnedLabels(labelStates(stamped(["pho-bo"]), unpublished))).toEqual([]);
  });

  it("count what the device earned once the journals are merged", () => {
    const { journal } = mergeJournals(emptyJournal(), stamped(["pho-bo"]));
    expect(earnedLabels(labelStates(journal, facts)).map((l) => l.id)).toEqual(["first-departure"]);
  });
});

describe("the journal's slices", () => {
  it("survive a JSON round trip", () => {
    for (const lang of ["fr", "en"] as const) {
      const page = journalPageData(lang);
      expect(JSON.parse(JSON.stringify(page))).toEqual(page);
      for (const id of LABEL_IDS) {
        const data = labelData(id, lang);
        expect(JSON.parse(JSON.stringify(data))).toEqual(data);
      }
    }
  });

  it("keep to the published recipes", () => {
    const published = (id: string) => id === "pho-bo" || id === "som-tam";
    const page = journalPageData("fr", { published });
    expect(page.recipes.map((r) => r.id).sort()).toEqual(["pho-bo", "som-tam"]);
    expect(Object.keys(page.facts.recipes).sort()).toEqual(["pho-bo", "som-tam"]);
    expect(labelData("golden-pestle", "fr", { published }).recipes.map((r) => r.id)).toEqual([
      "som-tam",
    ]);
  });

  it("speak the page's language", () => {
    expect(labelData("first-departure", "fr").label.title).toBe("Premier départ");
    expect(labelData("first-departure", "en").label.title).toBe("First departure");
  });
});
