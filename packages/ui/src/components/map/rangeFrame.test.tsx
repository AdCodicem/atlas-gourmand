import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { clientMarkup } from "./clientMarkup.test-utils";
import { RangeMap } from "./RangeMap";
import { countriesInView } from "./camera";
import { rangeCamera, rangeOutlinesIn } from "./rangeFrame";
import { hasWorldMap, registerWorldMap, type WorldCountry } from "./geo";
import type { MapArea } from "./sheet";
// The outlines, not the entry: importing `@atlas-gourmand/ui/world-map` would register them, and
// this file starts with no world map, as the site's sheets do.
import outlines from "./world-map.json";

const WORLD_COUNTRIES = outlines as unknown as Record<string, WorldCountry>;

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

/** Every point of an outline in world space, read by hand: relative pairs, `m` opening a ring. */
function points(c: WorldCountry): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  let pen: [number, number] = [0, 0];
  let start: [number, number] = [0, 0];
  let opening = false;
  const tokens = c.d.match(/[mz]|-?\d+/g) ?? [];
  for (let i = 0; i < tokens.length; i++) {
    const tk = tokens[i];
    if (tk === "m") opening = true;
    else if (tk === "z") pen = start;
    else {
      pen = [pen[0] + Number(tk), pen[1] + Number(tokens[++i])];
      if (opening) start = pen;
      opening = false;
      out.push([c.x + pen[0] * c.k, c.y + pen[1] * c.k]);
    }
  }
  return out;
}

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

  it("culls up and down too, dropping only what lies wholly outside its frame", () => {
    const krok: MapArea[] = [
      {
        id: "used",
        label: "Isan",
        points: [
          [101, 18],
          [105, 18],
          [105, 14],
          [101, 14],
        ],
      },
    ];
    for (const framing of [...FRAMINGS, { areas: krok }]) {
      const camera = rangeCamera(framing);
      const kept = new Set(Object.keys(rangeOutlinesIn(framing, WORLD_COUNTRIES)));
      const across = countriesInView(camera, WORLD_COUNTRIES).map(([cc]) => cc);
      // What it keeps, the culling across keeps too.
      for (const cc of kept) expect(across).toContain(cc);
      // What it drops has none of its points in the frame: no pixel of the sheet changes.
      const [vx, vy, vw, vh] = camera.viewBox;
      const inFrame = ([x, y]: [number, number]) => {
        const [sx, sy] = [x * camera.scale + camera.tx, y * camera.scale + camera.ty];
        return sx >= vx && sx <= vx + vw && sy >= vy && sy <= vy + vh;
      };
      for (const cc of across.filter((code) => !kept.has(code)))
        expect(points(WORLD_COUNTRIES[cc]).some(inFrame), cc).toBe(false);
    }
    // Isan's sheet draws a band of Asia, never Russia from the Arctic to the Indian Ocean's islands.
    const isan = Object.keys(rangeOutlinesIn({ areas: krok }, WORLD_COUNTRIES));
    expect(isan).toEqual(expect.arrayContaining(["th", "la", "kh", "vn"]));
    expect(isan).not.toContain("ru");
    expect(isan.length).toBeLessThan(
      countriesInView(rangeCamera({ areas: krok }), WORLD_COUNTRIES).length,
    );
  });

  it("draws from them exactly what it draws from the registry", () => {
    const carried = FRAMINGS.map((framing) =>
      clientMarkup(
        <RangeMap {...framing} seed="x" outlines={rangeOutlinesIn(framing, WORLD_COUNTRIES)} />,
      ),
    );
    registerWorldMap(WORLD_COUNTRIES);
    FRAMINGS.forEach((framing, i) =>
      expect(carried[i]).toBe(clientMarkup(<RangeMap {...framing} seed="x" />)),
    );
  });
});
