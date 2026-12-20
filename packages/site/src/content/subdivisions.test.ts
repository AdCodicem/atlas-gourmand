import { describe, expect, it } from "vitest";
import { SUBDIVISIONS, subdivisionPathAt } from "@atlas-gourmand/ui/subdivisions";
import { hrefOf, routeOf } from "../paths";
import { contentOf } from "./contentOf";
import { placeStructures, recipeStructures } from "./data";
import { placeHit, placeLabel, placeNote, placeTree } from "./searchModel";
import { CONTENT_SLUGS } from "./slugs";
import { DETAILED_COUNTRIES, OVERSEAS, TERROIRS, subdivisionPathOf } from "./subdivisions";

/** Whether a point lies inside a loosely drawn outline, in degrees (even-odd). */
function within(outline: ReadonlyArray<readonly [number, number]>, lon: number, lat: number) {
  let odd = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const [xi, yi] = outline[i];
    const [xj, yj] = outline[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) odd = !odd;
  }
  return odd;
}

describe("the detailed countries", () => {
  it("are the subdivisions the maps draw, rung for rung", () => {
    for (const [cc, country] of Object.entries(DETAILED_COUNTRIES)) {
      const geo = SUBDIVISIONS[cc.toLowerCase()];
      expect(geo, cc).toBeDefined();
      const mine = Object.fromEntries(country.subdivisions.map((s) => [s.id, s.parent]));
      const drawn = Object.fromEntries(Object.entries(geo.u).map(([id, u]) => [id, u.p]));
      expect(mine).toEqual(drawn);
    }
  });

  it("name every subdivision in every language, as the content spells it", () => {
    for (const lang of ["fr", "en"] as const) {
      const { subdivisionNames } = contentOf(lang);
      for (const country of Object.values(DETAILED_COUNTRIES))
        for (const s of country.subdivisions) expect(subdivisionNames[s.id], s.id).toBeTruthy();
    }
    expect(contentOf("fr").subdivisionNames["FR-BRE"]).toBe("Bretagne");
    expect(contentOf("en").subdivisionNames["FR-BRE"]).toBe("Brittany");
  });

  it("give a place one address per language, nested and read back", () => {
    for (const lang of ["fr", "en"] as const) {
      const href = hrefOf({ screen: "place", id: "FR-59" }, lang, CONTENT_SLUGS);
      expect(href).toBe(
        lang === "fr"
          ? "/fr/explorer/france/hauts-de-france/nord"
          : "/en/explore/france/hauts-de-france/nord",
      );
      for (const s of DETAILED_COUNTRIES.FR.subdivisions) {
        const at = hrefOf({ screen: "place", id: s.id }, lang, CONTENT_SLUGS);
        expect(routeOf(at, CONTENT_SLUGS)?.route, at).toEqual({ screen: "place", id: s.id });
      }
    }
    expect(hrefOf({ screen: "place", id: "FR-BRE" }, "en", CONTENT_SLUGS)).toBe(
      "/en/explore/france/brittany",
    );
    // A department is read under its own region only.
    expect(routeOf("/fr/explorer/france/bretagne/nord", CONTENT_SLUGS)).toBeUndefined();
  });

  it("file the overseas regions as countries of their own, each in its zone", () => {
    for (const code of Object.keys(OVERSEAS)) {
      expect(DETAILED_COUNTRIES[code]).toBeUndefined();
      expect(SUBDIVISIONS[code.toLowerCase()]).toBeUndefined();
    }
  });
});

describe("a recipe's place below its country", () => {
  it("lies in the department it names, which its region holds", () => {
    const with_ = recipeStructures.filter((r) => r.subdivision);
    expect(with_.map((r) => r.id)).toContain("flamiche-au-maroilles");
    for (const r of with_) {
      expect(DETAILED_COUNTRIES[r.countryCode], r.id).toBeDefined();
      const place = placeStructures.find((p) => p.id === r.id);
      expect(place, r.id).toBeDefined();
      const geo = SUBDIVISIONS[r.countryCode.toLowerCase()];
      expect(subdivisionPathAt(geo, place!.lon, place!.lat), r.id).toEqual(
        subdivisionPathOf(r.subdivision!),
      );
    }
    expect(subdivisionPathOf("FR-59")).toEqual(["FR-HDF", "FR-59"]);
  });

  it("names a department in every recipe of a detailed country", () => {
    for (const r of recipeStructures)
      if (DETAILED_COUNTRIES[r.countryCode]) expect(r.subdivision, r.id).toBeTruthy();
  });

  it("is washed in its terroir, which holds its pin", () => {
    for (const [key, outline] of Object.entries(TERROIRS)) {
      expect(outline.length, key).toBeGreaterThanOrEqual(8);
      expect(outline.length, key).toBeLessThanOrEqual(16);
      const [cc, regionId] = key.split("|");
      const places = placeStructures.filter((p) => p.countryCode === cc && p.regionId === regionId);
      expect(places.length, key).toBeGreaterThan(0);
      for (const p of places) expect(within(outline, p.lon, p.lat), p.id).toBe(true);
    }
    // A town stays a pin alone.
    expect(TERROIRS["VN|hanoi"]).toBeUndefined();
    const flamiche = contentOf("fr").places.find((p) => p.id === "flamiche-au-maroilles");
    expect(flamiche?.terroir).toBe(TERROIRS["FR|avesnois"]);
    expect(flamiche?.subdivisions).toEqual([
      { id: "FR-HDF", name: "Hauts-de-France" },
      { id: "FR-59", name: "Nord" },
    ]);
  });
});

describe("the search's places", () => {
  const content = contentOf("fr");

  it("nest a detailed country's regions and departments, never its terroirs", () => {
    const tree = placeTree(content);
    const europe = tree.find((z) => z.value === "z:europe");
    const france = europe?.children?.find((k) => k.value === "k:FR");
    expect(france?.children).toEqual([{ value: "s:FR-HDF", children: [{ value: "s:FR-59" }] }]);
    const keys = JSON.stringify(tree);
    expect(keys).not.toContain("r:FR|");
    // The other countries keep their regions.
    expect(keys).toContain("r:VN|hanoi");
    expect(placeLabel("s:FR-59", content)).toBe("Nord");
    const flamiche = content.recipes.find((r) => r.id === "flamiche-au-maroilles")!;
    expect(placeHit(flamiche, "s:FR-HDF")).toBe(true);
    expect(placeHit(flamiche, "s:FR-59")).toBe(true);
    expect(placeHit(flamiche, "n:FR")).toBe(false);
  });

  it("write « France » beside an overseas region, and nothing beside a country", () => {
    expect(placeNote("k:GP", content)).toBe("France");
    expect(placeNote("k:FR", content)).toBeUndefined();
    expect(placeNote("s:FR-59", content)).toBeUndefined();
  });
});
