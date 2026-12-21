import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { clientMarkup } from "../map/clientMarkup.test-utils";
import { Waypoint } from "./Waypoint";
import { waypointOutlinesIn } from "./waypointFrame";
import { hasWorldMap, registerWorldMap, type WorldCountry } from "../map/geo";
// The outlines, not the entry: importing `@atlas-gourmand/ui/world-map` would register them, and
// this file starts with no world map, as the site's recipe pages do.
import outlines from "../map/world-map.json";

const WORLD_COUNTRIES = outlines as unknown as Record<string, WorldCountry>;

const hanoi = { place: "Hanoï", countryCode: "VN", country: "Việt Nam", lat: 21.03, lon: 105.85 };
const puebla = { place: "Puebla", countryCode: "MX", country: "Mexique", lat: 19.04, lon: -98.2 };
const suva = { place: "Suva", countryCode: "FJ", country: "Fidji", lat: -18.14, lon: 178.44 };
// Papeete filed under France: France frames the vignette (its width sets the window's) but lies
// nowhere near it.
const papeete = {
  place: "Papeete",
  countryCode: "FR",
  country: "France",
  lat: -17.53,
  lon: -149.57,
};
const PLACES = [hanoi, puebla, suva, papeete];
const VARIANTS = [{}, { frame: "country" as const }, { ratio: 1 }];

/** What a page carries: the outlines, through its data. */
const carried = (place: Parameters<typeof waypointOutlinesIn>[0]) =>
  JSON.parse(JSON.stringify(waypointOutlinesIn(place, WORLD_COUNTRIES))) as ReturnType<
    typeof waypointOutlinesIn
  >;

const drawn = (html: string) => {
  const byOutline = new Map(Object.entries(WORLD_COUNTRIES).map(([cc, c]) => [c.d, cc]));
  return [...html.matchAll(/ d="([^"]+)"/g)].flatMap(([, d]) => byOutline.get(d) ?? []);
};

// In order: the world map is registered half way through, and nothing takes it back.
describe("a waypoint given its outlines", () => {
  it("draws them with no world map registered", () => {
    expect(hasWorldMap()).toBe(false);
    const html = renderToStaticMarkup(<Waypoint {...hanoi} outlines={carried(hanoi)} />);
    expect(html).toContain('data-focus="true"');
    expect(drawn(html)).toEqual(expect.arrayContaining(["vn", "la", "cn", "th", "kh"]));
    // Without them, the atlas grid alone.
    expect(drawn(renderToStaticMarkup(<Waypoint {...hanoi} />))).toEqual([]);
  });

  it("carries plain data: the countries the waypoint draws, and its own, in the world's order", () => {
    const world = Object.keys(WORLD_COUNTRIES);
    for (const place of PLACES) {
      const outlines = waypointOutlinesIn(place, WORLD_COUNTRIES);
      expect(JSON.parse(JSON.stringify(outlines))).toEqual(outlines);
      const codes = Object.keys(outlines);
      expect(codes).toEqual(world.filter((cc) => codes.includes(cc)));
      expect(codes).toContain(place.countryCode.toLowerCase());
      expect(codes.length).toBeLessThan(world.length / 5);
    }
  });

  it("keeps its own country, which frames it, where its frame doesn't show it", () => {
    const outlines = carried(papeete);
    expect(Object.keys(outlines)).toContain("fr");
    expect(
      drawn(renderToStaticMarkup(<Waypoint {...papeete} outlines={outlines} />)),
    ).not.toContain("fr");
  });

  it("draws exactly what it draws from the whole world's", () => {
    const withOutlines = PLACES.flatMap((place) =>
      VARIANTS.map((v) =>
        clientMarkup(
          <Waypoint {...place} {...v} outlines={carried({ ...place, ...v })} seed={place.place} />,
        ),
      ),
    );
    registerWorldMap(WORLD_COUNTRIES);
    const fromRegistry = PLACES.flatMap((place) =>
      VARIANTS.map((v) => clientMarkup(<Waypoint {...place} {...v} seed={place.place} />)),
    );
    expect(withOutlines).toEqual(fromRegistry);
    // And the drawing is the vignette's, not the grid alone.
    for (const html of fromRegistry) expect(drawn(html).length).toBeGreaterThan(0);
  });
});
