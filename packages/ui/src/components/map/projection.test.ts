import { describe, expect, it } from "vitest";
import {
  boxOfBounds,
  formatCoords,
  latAtY,
  lonAtX,
  project,
  WORLD_H,
  WORLD_VIEW,
  WORLD_W,
} from "./projection";
import { lookupCountry, registerWorldMap } from "./geo";
import { WORLD_COUNTRIES } from "../../world-map";

registerWorldMap(WORLD_COUNTRIES);

/** Les anneaux d'un tracé généré, dans la grille locale du pays. */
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
      // Après `z`, le point courant revient au début du sous-tracé.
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

describe("projection Natural Earth I", () => {
  it("garde le rapport 1,92 des atlas", () => {
    expect(WORLD_W / WORLD_H).toBeCloseTo(1.92, 2);
  });

  it("place le point (0, 0) au centre du repère", () => {
    const [x, y] = project(0, 0);
    expect(x).toBeCloseTo(WORLD_W / 2, 6);
    expect(y).toBeCloseTo(WORLD_H / 2, 6);
  });

  it("croît vers l'est et vers le nord", () => {
    expect(project(10, 0)[0]).toBeGreaterThan(project(-10, 0)[0]);
    expect(project(0, 40)[1]).toBeLessThan(project(0, -40)[1]); // y descend vers le sud
  });

  it("cadre le monde de 84° N à 58° S", () => {
    expect(WORLD_VIEW[1]).toBeCloseTo(project(0, 84)[1], 6);
    expect(WORLD_VIEW[1] + WORLD_VIEW[3]).toBeCloseTo(project(0, -58)[1], 6);
  });

  it("échantillonne les bords courbes d'un rectangle géographique", () => {
    // Les méridiens de Natural Earth sont courbes : le cadre d'un rectangle
    // déborde ce que donneraient ses seuls quatre coins.
    const box = boxOfBounds(-20, -36, 52, 38);
    const corners = [project(-20, -36), project(52, -36), project(-20, 38), project(52, 38)];
    expect(box[0]).toBeLessThanOrEqual(Math.min(...corners.map((c) => c[0])) + 1e-9);
    expect(box[2]).toBeGreaterThan(0);
  });
});

/**
 * Le garde-fou du pipeline : les tracés sont projetés à la génération
 * (`scripts/generate-world-map.mjs`, qui embarque le même polynôme), les
 * épingles le sont ici, au rendu. Si les deux dérivaient, les épingles
 * tomberaient à côté des pays — ce test le verrait tout de suite.
 */
describe("épingles et tracés partagent le même repère", () => {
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

  it.each(cities)("%s — %s tombe dans le cadre du pays", (country, _city, lat, lon) => {
    const geo = lookupCountry(country);
    expect(geo, `pays absent du jeu de données : ${country}`).toBeDefined();
    const [x, y] = project(lon, lat);
    const [bx, by, bw, bh] = geo!.b;
    expect(x).toBeGreaterThanOrEqual(bx);
    expect(x).toBeLessThanOrEqual(bx + bw);
    expect(y).toBeGreaterThanOrEqual(by);
    expect(y).toBeLessThanOrEqual(by + bh);
  });
});

describe("inverse de la projection", () => {
  it.each([-58, -20, 0, 35, 84])("retrouve la latitude %s° depuis son ordonnée", (lat) => {
    expect(latAtY(project(0, lat)[1])).toBeCloseTo(lat, 4);
  });

  it.each([
    [-170, 0],
    [-30, 60],
    [105, 21],
    [178, -40],
  ])("retrouve la longitude %s° à sa latitude", (lon, lat) => {
    expect(lonAtX(project(lon, lat)[0], lat)).toBeCloseTo(lon, 4);
  });
});

/**
 * Garde-fou de l'antiméridien. Natural Earth ne coupe pas tous les pays à
 * ±180° : la Russie et les Fidji arrivent en un seul anneau qui repart de −180.
 * Écarté au lieu d'être découpé, cet anneau emportait la masse continentale
 * entière — la Russie n'était plus, sur la carte, qu'une poignée d'îles.
 */
describe("pays à cheval sur l'antiméridien", () => {
  const solides = [
    "Russie",
    "Canada",
    "Chine",
    "Brésil",
    "Australie",
    "États-Unis",
    "Inde",
    "Argentine",
  ];

  it.each(solides)("%s garde sa masse continentale", (name) => {
    const geo = lookupCountry(name);
    expect(geo, `pays absent du jeu de données : ${name}`).toBeDefined();
    const rings = ringsOf(geo!.d);
    const areas = rings.map(ringArea);
    const main = rings[areas.indexOf(Math.max(...areas))];
    const xs = main.map((p) => p[0]);
    const width = (Math.max(...xs) - Math.min(...xs)) * geo!.k;
    // La plus grande terre occupe l'essentiel du cadre du pays — un archipel de
    // confettis, lui, n'en couvrirait qu'un pour cent.
    expect(width).toBeGreaterThan(geo!.b[2] * 0.45);
  });

  it("recoud les Fidji des deux côtés de la carte", () => {
    const fj = lookupCountry("Fidji");
    expect(fj).toBeDefined();
    const xs = ringsOf(fj!.d)
      .flat()
      .map((p) => fj!.x + p[0] * fj!.k);
    expect(Math.min(...xs)).toBeLessThan(30);
    expect(Math.max(...xs)).toBeGreaterThan(WORLD_W - 30);
  });
});

describe("formatCoords", () => {
  it("écrit les relevés en degrés et minutes", () => {
    expect(formatCoords(21.03, 105.85)).toBe("21°02′N 105°51′E");
  });

  it("nomme les hémisphères sud et ouest en français", () => {
    expect(formatCoords(-12.05, -77.04)).toBe("12°03′S 77°02′O");
  });

  it("reporte la retenue quand les minutes arrondissent à 60", () => {
    expect(formatCoords(9.999, 0)).toBe("10°00′N 0°00′E");
  });
});
