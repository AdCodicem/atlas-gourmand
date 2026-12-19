import { describe, expect, it } from "vitest";
import { LANGS } from "@atlas-gourmand/ui";
import { dishSketchIds } from "../content/dishSketches";
import { recipePageStructures } from "../content/recipePages";
import { homeData } from "./home";
import { cookData, recipeData } from "./recipe";

/*
 * A page's slice is plain data: what JSON writes and reads back unchanged — the real site carries
 * it in the page's HTML and in its `.data` (ADR 0013). No function, no React element, no class.
 */

/** The slice as the page carries it, read back. */
const carried = <T>(slice: T): T => JSON.parse(JSON.stringify(slice)) as T;

const withPages = Object.keys(recipePageStructures);

describe("a page's slice", () => {
  it("covers the recipes with a page", () => {
    expect(withPages).toContain("pho-bo");
    expect(withPages).toContain("pho-ga");
  });

  for (const lang of LANGS)
    describe(`in ${lang}`, () => {
      it("is plain data on every recipe's page and in its cooking mode", () => {
        for (const id of withPages) {
          const recipe = recipeData(id, lang);
          expect(carried(recipe), id).toEqual(recipe);
          const cook = cookData(id, lang);
          expect(carried(cook), id).toEqual(cook);
        }
      });

      it("gives the cooking mode the part of the page it cooks from, and nothing it doesn't show", () => {
        for (const id of withPages)
          expect(Object.keys(cookData(id, lang).page).sort(), id).toEqual([
            "baseServings",
            "equipment",
            "id",
            "ingredients",
            "prepCuts",
            "steps",
            "techniques",
          ]);
      });

      it("is plain data on the home page", () => {
        const home = homeData(lang);
        expect(carried(home)).toEqual(home);
      });
    });
});

describe("a recipe's slice", () => {
  it("names the foodstuffs its lines cite, and the gestures it asks for", () => {
    const { page, pantry, techniques } = recipeData("pho-bo", "fr");
    for (const group of page.ingredients)
      for (const line of group.items) expect(pantry[line.ref], line.ref).toBeDefined();
    for (const { id } of page.techniques) expect(techniques[id], id).toBeTruthy();
  });

  it("reads its family from its mother, the mother first", () => {
    const { family, familyName, mother } = recipeData("pho-ga", "fr");
    expect(family.map((r) => r.id)).toEqual(["pho-bo", "pho-ga", "pho-chay", "pho-cuon"]);
    expect(familyName?.name).toBe("phở");
    expect(mother).toMatchObject({ id: "pho-bo", title: "Phở bò" });
  });

  it("draws each sister's sketch on its vignette, once it exists", () => {
    const sketched = new Set(dishSketchIds());
    const { family } = recipeData("pho-ga", "fr");
    for (const sister of family)
      expect(sister.sketch !== undefined, sister.id).toBe(sketched.has(sister.id));
    expect(family.find((r) => r.id === "pho-bo")?.sketch?.src).toBe(
      recipeData("pho-bo", "fr").sketch?.src,
    );
  });

  it("names only the published recipes of its family", () => {
    const published = (id: string) => id !== "pho-chay";
    const { family } = recipeData("pho-ga", "fr", { published });
    expect(family.map((r) => r.id)).toEqual(["pho-bo", "pho-ga", "pho-cuon"]);
  });

  it("names no family when its mother isn't published, and still says what it declines", () => {
    const published = (id: string) => id === "pho-ga";
    const data = recipeData("pho-ga", "fr", { published });
    expect(data.family).toEqual([]);
    expect(data.familyName).toBeUndefined();
    expect(data.mother?.id).toBe("pho-bo");
  });

  it("names no family when it is alone in it", () => {
    const data = recipeData("pho-bo", "fr", { published: (id) => id === "pho-bo" });
    expect(data.family).toEqual([]);
    expect(data.familyName).toBeUndefined();
    expect(data.mother).toBeUndefined();
  });

  it("refuses a recipe without a page", () => {
    expect(() => recipeData("moussaka", "fr")).toThrow();
  });
});

describe("the home page's slice", () => {
  it("lists the latest recipes, never a declination", () => {
    const { latest } = homeData("fr");
    expect(latest).toHaveLength(3);
    expect(latest.map((r) => r.id)).not.toContain("pho-ga");
  });

  it("lists only the published recipes", () => {
    const all = homeData("fr", { latest: 100 }).latest.map((r) => r.id);
    const published = (id: string) => id !== all[0];
    const { latest } = homeData("fr", { published });
    expect(latest.map((r) => r.id)).toEqual(all.filter(published).slice(0, 3));
  });

  it("orders its list newest first, as the published list says", () => {
    const newest = ["som-tam", "pho-cuon", "pho-chay", "pho-ga", "pho-bo"];
    const published = (id: string) => newest.includes(id);
    const { latest } = homeData("fr", { published, newest, latest: 6 });
    // The phở's declinations stand behind their mother.
    expect(latest.map((r) => r.id)).toEqual(["som-tam", "pho-bo"]);
  });

  it("counts its figures from the recipes it shows, declinations included", () => {
    const published = (id: string) => ["som-tam", "pho-bo", "pho-ga"].includes(id);
    expect(homeData("fr", { published }).figures).toEqual({
      recipes: 3,
      countries: 2,
      continents: 1,
    });
    const all = homeData("en").figures;
    expect(all.continents).toBe(5);
    expect(all.countries).toBeGreaterThan(10);
  });

  it("stamps two places in the reader's words, printed in their own", () => {
    const [vn, mx] = homeData("en").stamps;
    expect(vn).toMatchObject({ countryCode: "VN", country: "Vietnam" });
    expect(mx.countryCode).toBe("MX");
  });
});
