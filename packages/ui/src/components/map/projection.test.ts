import { describe, expect, it } from "vitest";
import { PSEUDO } from "../../i18n/pseudo";
import {
  boxOfBounds,
  cardinals,
  formatCoords,
  latAtY,
  lonAtX,
  project,
  WORLD_H,
  WORLD_VIEW,
  WORLD_W,
} from "./projection";
import { lookupCountry, outlineSpans, registerWorldMap } from "./geo";
import { WORLD_COUNTRIES } from "../../world-map";

registerWorldMap(WORLD_COUNTRIES);

/** The rings of a generated outline, in the country's local grid. */
function ringsOf(d: string): Array<Array<[number, number]>> {
  const out: Array<Array<[number, number]>> = [];
  let cur: Array<[number, number]> = [];
  let x = 0;
  let y = 0;
  let sx = 0;
  let sy = 0;
  const toks = d.match(/[mz]|-?\d+/g) ?? [];
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (t === "m") {
      if (cur.length) out.push(cur);
      cur = [];
      continue;
    }
    if (t === "z") {
      // After `z`, the current point goes back to the start of the subpath.
      x = sx;
      y = sy;
      continue;
    }
    x += Number(t);
    y += Number(toks[++i]);
    if (!cur.length) {
      sx = x;
      sy = y;
    }
    cur.push([x, y]);
  }
  if (cur.length) out.push(cur);
  return out;
}

const ringArea = (r: Array<[number, number]>) => {
  let a = 0;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    a += r[j][0] * r[i][1] - r[i][0] * r[j][1];
  }
  return Math.abs(a) / 2;
};

describe("Natural Earth I projection", () => {
  it("keeps the atlases' 1.92 ratio", () => {
    expect(WORLD_W / WORLD_H).toBeCloseTo(1.92, 2);
  });

  it("puts the point (0, 0) at the center of world space", () => {
    const [x, y] = project(0, 0);
    expect(x).toBeCloseTo(WORLD_W / 2, 6);
    expect(y).toBeCloseTo(WORLD_H / 2, 6);
  });

  it("grows toward the east and the north", () => {
    expect(project(10, 0)[0]).toBeGreaterThan(project(-10, 0)[0]);
    expect(project(0, 40)[1]).toBeLessThan(project(0, -40)[1]); // y runs down toward the south
  });

  it("frames the world from 84° N to 58° S", () => {
    expect(WORLD_VIEW[1]).toBeCloseTo(project(0, 84)[1], 6);
    expect(WORLD_VIEW[1] + WORLD_VIEW[3]).toBeCloseTo(project(0, -58)[1], 6);
  });

  it("samples the curved edges of a geographic rectangle", () => {
    // Natural Earth's meridians are curved: a rectangle's frame overflows what
    // its four corners alone would give.
    const box = boxOfBounds(-20, -36, 52, 38);
    const corners = [project(-20, -36), project(52, -36), project(-20, 38), project(52, 38)];
    expect(box[0]).toBeLessThanOrEqual(Math.min(...corners.map((c) => c[0])) + 1e-9);
    expect(box[2]).toBeGreaterThan(0);
  });
});

/**
 * The pipeline's safeguard: the outlines are projected at generation time
 * (`scripts/generate-world-map.mjs`, which embeds the same polynomial), the
 * pins here, at render time. If the two drifted apart, the pins would land
 * beside their countries — this test would catch it right away.
 */
describe("pins and outlines share the same coordinate space", () => {
  const cities: Array<[string, string, number, number]> = [
    ["Việt Nam", "Hanoï", 21.03, 105.85],
    ["Mexique", "Puebla", 19.04, -98.2],
    ["Maroc", "Fès", 34.03, -5.0],
    ["Grèce", "Náxos", 37.1, 25.53],
    ["Pérou", "Lima", -12.05, -77.04],
    ["Japon", "Fukuoka", 33.59, 130.4],
    ["Nouvelle-Zélande", "Rotorua", -38.14, 176.25],
    ["Islande", "Reykjavík", 64.15, -21.94],
  ];

  it.each(cities)("%s — %s lands inside the country's frame", (country, _city, lat, lon) => {
    const geo = lookupCountry(country);
    expect(geo, `country missing from the dataset: ${country}`).toBeDefined();
    const [x, y] = project(lon, lat);
    const [bx, by, bw, bh] = geo!.b;
    expect(x).toBeGreaterThanOrEqual(bx);
    expect(x).toBeLessThanOrEqual(bx + bw);
    expect(y).toBeGreaterThanOrEqual(by);
    expect(y).toBeLessThanOrEqual(by + bh);
  });
});

describe("projection inverse", () => {
  it.each([-58, -20, 0, 35, 84])("recovers latitude %s° from its y", (lat) => {
    expect(latAtY(project(0, lat)[1])).toBeCloseTo(lat, 4);
  });

  it.each([
    [-170, 0],
    [-30, 60],
    [105, 21],
    [178, -40],
  ])("recovers longitude %s° at its latitude", (lon, lat) => {
    expect(lonAtX(project(lon, lat)[0], lat)).toBeCloseTo(lon, 4);
  });
});

/**
 * Antimeridian safeguard. Natural Earth doesn't clip every country at ±180°:
 * Russia and Fiji arrive as a single ring that restarts from −180. Dropped
 * instead of cut, that ring took the whole landmass with it — on the map,
 * Russia was nothing more than a handful of islands.
 */
describe("countries straddling the antimeridian", () => {
  const solid = [
    "Russie",
    "Canada",
    "Chine",
    "Brésil",
    "Australie",
    "États-Unis",
    "Inde",
    "Argentine",
  ];

  it.each(solid)("%s keeps its landmass", (name) => {
    const geo = lookupCountry(name);
    expect(geo, `country missing from the dataset: ${name}`).toBeDefined();
    const rings = ringsOf(geo!.d);
    const areas = rings.map(ringArea);
    const main = rings[areas.indexOf(Math.max(...areas))];
    const xs = main.map((p) => p[0]);
    const width = (Math.max(...xs) - Math.min(...xs)) * geo!.k;
    // The largest landmass fills most of the country's frame — an archipelago
    // of confetti would only cover one percent of it.
    expect(width).toBeGreaterThan(geo!.b[2] * 0.45);
  });

  it("stitches Fiji back together on both sides of the map", () => {
    const fj = lookupCountry("Fidji");
    expect(fj).toBeDefined();
    const xs = ringsOf(fj!.d)
      .flat()
      .map((p) => fj!.x + p[0] * fj!.k);
    expect(Math.min(...xs)).toBeLessThan(30);
    expect(Math.max(...xs)).toBeGreaterThan(WORLD_W - 30);
  });
});

/*
 * A still frame culls the countries by how far their rings reach across (`outlineSpans`, read
 * from the path with a scanner of its own): checked here against the rings as this file decodes
 * them, for every country of the dataset.
 */
describe("outlineSpans", () => {
  it("reads how far each ring reaches across, as its path draws it", () => {
    for (const [cc, c] of Object.entries(WORLD_COUNTRIES)) {
      const expected = ringsOf(c.d).flatMap((r) => {
        const xs = r.map((p) => c.x + p[0] * c.k);
        return [Math.min(...xs), Math.max(...xs)];
      });
      const spans = outlineSpans(c);
      expect(spans, cc).toHaveLength(expected.length);
      spans.forEach((x, i) => expect(x, cc).toBeCloseTo(expected[i], 9));
    }
  });

  it("gives Fiji the two edges of the map, never the width between them", () => {
    const spans = outlineSpans(lookupCountry("Fidji")!);
    for (let i = 0; i < spans.length; i += 2) {
      expect(spans[i + 1] < 30 || spans[i] > WORLD_W - 30).toBe(true);
    }
  });
});

describe("formatCoords", () => {
  it("writes readings in degrees and minutes", () => {
    expect(formatCoords(21.03, 105.85)).toBe("21°02′N 105°51′E");
  });

  it("names the southern and western hemispheres in French", () => {
    expect(formatCoords(-12.05, -77.04)).toBe("12°03′S 77°02′O");
  });

  it("carries over when the minutes round to 60", () => {
    expect(formatCoords(9.999, 0)).toBe("10°00′N 0°00′E");
  });

  it("writes the west as English does, the other letters alike", () => {
    expect(formatCoords(-12.05, -77.04, "en")).toBe("12°03′S 77°02′W");
    expect(formatCoords(21.03, 105.85, "en")).toBe("21°02′N 105°51′E");
    expect(formatCoords(-12.05, -77.04, "fr")).toBe("12°03′S 77°02′O");
  });

  it("mirrors the letters in the pseudo-locale, never brackets them", () => {
    expect(formatCoords(-12.05, -77.04, PSEUDO)).toBe("12°03′Š 77°02′Ô");
  });
});

describe("cardinals", () => {
  it("are the reading language's letters", () => {
    expect(cardinals()).toEqual({ north: "N", south: "S", east: "E", west: "O" });
    expect(cardinals("en")).toEqual({ north: "N", south: "S", east: "E", west: "W" });
  });
});
