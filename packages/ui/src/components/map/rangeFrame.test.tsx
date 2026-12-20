import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RangeMap } from "./RangeMap";
import { rangeOutlinesIn } from "./rangeFrame";
import { hasWorldMap, registerWorldMap } from "./geo";
import type { MapArea } from "./sheet";
// The outlines, not the entry: importing `@atlas-gourmand/ui/world-map` would register them, and
// this file starts with no world map, as the site's sheets do.
import { WORLD_COUNTRIES } from "./world-map.generated";

/** The Mekong's lowlands: a fitted frame. */
const mekong: MapArea[] = [
  {
    id: "grown",
    label: "Cultivé",
    points: [
      [100, 20],
      [106, 22],
      [109, 15],
      [105, 9],
      [101, 12],
    ],
  },
];
/** Across the tropics: the world frame, the culantro's. */
const tropics: MapArea[] = [
  {
    id: "wild",
    label: "Sauvage",
    points: [
      [-90, 20],
      [-60, 15],
      [-40, -10],
      [-70, -20],
      [-90, 0],
    ],
  },
];
const FRAMINGS = [
  { areas: mekong },
  { areas: tropics, frame: "world" as const },
  { areas: mekong, ratio: 1 },
];

const drawn = (html: string) => {
  const byOutline = new Map(Object.entries(WORLD_COUNTRIES).map(([cc, c]) => [c.d, cc]));
  return [...html.matchAll(/ d="([^"]+)"/g)].flatMap(([, d]) => byOutline.get(d) ?? []);
};

// In order: the world map is registered half way through, and nothing takes it back.
describe("a range map given its outlines", () => {
  it("draws them with no world map registered", () => {
    expect(hasWorldMap()).toBe(false);
    const outlines = rangeOutlinesIn({ areas: mekong }, WORLD_COUNTRIES);
    const html = renderToStaticMarkup(<RangeMap areas={mekong} outlines={outlines} seed="x" />);
    expect(drawn(html)).toEqual(expect.arrayContaining(["vn", "la", "th", "kh"]));
    expect(drawn(renderToStaticMarkup(<RangeMap areas={mekong} seed="x" />))).toEqual([]);
  });

  it("carries plain data: the countries the map draws, in the world's order", () => {
    const world = Object.keys(WORLD_COUNTRIES);
    for (const framing of FRAMINGS) {
      const outlines = rangeOutlinesIn(framing, WORLD_COUNTRIES);
      expect(JSON.parse(JSON.stringify(outlines))).toEqual(outlines);
      const codes = Object.keys(outlines);
      expect(codes).toEqual(world.filter((cc) => codes.includes(cc)));
    }
    expect(Object.keys(rangeOutlinesIn({ areas: mekong }, WORLD_COUNTRIES)).length).toBeLessThan(
      world.length / 5,
    );
  });

  it("draws from them exactly what it draws from the registry", () => {
    const carried = FRAMINGS.map((framing) =>
      renderToStaticMarkup(
        <RangeMap {...framing} seed="x" outlines={rangeOutlinesIn(framing, WORLD_COUNTRIES)} />,
      ),
    );
    registerWorldMap(WORLD_COUNTRIES);
    FRAMINGS.forEach((framing, i) =>
      expect(carried[i]).toBe(renderToStaticMarkup(<RangeMap {...framing} seed="x" />)),
    );
  });
});
