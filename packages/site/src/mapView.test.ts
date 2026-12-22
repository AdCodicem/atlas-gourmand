import { describe, expect, it } from "vitest";
import { LANGS, type AtlasView } from "@atlas-gourmand/ui";
import { contentOf } from "./content/contentOf";
import { mapData } from "./slices/places";
import { recipeData } from "./slices/recipe";
import { mapViewKey, mapViewQuery, readMapView, recipeMapView } from "./mapView";

const { places } = mapData("fr");

describe("the map's view in its address (#187)", () => {
  it("writes each rung with the search's keys, the world and a continent as the bare address", () => {
    expect(mapViewKey({ level: "world" })).toBeUndefined();
    expect(mapViewKey({ level: "continent", continent: "asia" })).toBeUndefined();
    expect(mapViewKey({ level: "country", countryCode: "la" })).toBe("k:LA");
    expect(mapViewKey({ level: "region", countryCode: "VN", regionId: "hanoi" })).toBe(
      "r:VN|hanoi",
    );
    expect(mapViewKey({ level: "subdivision", countryCode: "FR", subdivision: "FR-59" })).toBe(
      "s:FR-59",
    );
    expect(mapViewQuery({ level: "world" })).toBe("");
    expect(mapViewQuery({ level: "subdivision", countryCode: "FR", subdivision: "FR-59" })).toBe(
      "?view=s%3AFR-59",
    );
  });

  it("reads back every rung the places stand in", () => {
    const views: AtlasView[] = places.flatMap((p) => [
      { level: "country", countryCode: p.countryCode },
      ...(p.regionId
        ? [{ level: "region", countryCode: p.countryCode, regionId: p.regionId } as AtlasView]
        : []),
      ...(p.subdivisions ?? []).map((s): AtlasView => ({
        level: "subdivision",
        countryCode: p.countryCode,
        subdivision: s.id,
      })),
    ]);
    expect(views.length).toBeGreaterThan(places.length);
    for (const view of views) {
      const read = readMapView(mapViewQuery(view), places);
      expect(mapViewKey(read), JSON.stringify(view)).toBe(mapViewKey(view));
    }
  });

  it("is the world for a view the map doesn't know", () => {
    for (const query of [
      "",
      "?view=",
      "?view=k:AQ",
      "?view=r:LA|nowhere",
      "?view=s:FR-75",
      "?view=z:southeast-asia",
      "?view=%3Cscript%3E",
      "?other=k:LA",
    ])
      expect(readMapView(query, places), query).toEqual({ level: "world" });
  });

  it("opens each recipe's waypoint on its place: its department, its region, its country", () => {
    for (const lang of LANGS)
      for (const card of contentOf(lang).recipes.filter((r) => places.some((p) => p.id === r.id))) {
        let data;
        try {
          data = recipeData(card.id, lang);
        } catch {
          continue; // a card without a page has no waypoint
        }
        const view = readMapView(
          mapViewQuery(recipeMapView({ ...data.card, places: data.places })),
          places,
        );
        expect(view.level, card.id).not.toBe("world");
        expect(view.countryCode?.toUpperCase()).toBe(card.countryCode.toUpperCase());
      }
    const flamiche = recipeData("flamiche-au-maroilles", "fr");
    expect(mapViewKey(recipeMapView({ ...flamiche.card, places: flamiche.places }))).toBe(
      "s:FR-59",
    );
  });
});
