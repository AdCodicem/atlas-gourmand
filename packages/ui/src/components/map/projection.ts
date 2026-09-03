/**
 * Projection de la mappemonde — Natural Earth I (Tom Patterson, 2007).
 *
 * Ni la fidélité des surfaces d'une équivalente, ni la rigidité d'un
 * rectangle : des méridiens courbes, des pôles resserrés, des continents aux
 * proportions justes. C'est la projection des atlas de papier, et c'est ce
 * qu'on attend d'une carte pliée dans un carnet de voyage.
 *
 * ⚠️ `scripts/generate-world-map.mjs` embarque le même polynôme : les tracés
 * sont projetés à la génération, les épingles le sont ici, au rendu — et les
 * deux doivent tomber dans le même repère. `projection.test.ts` vérifie que
 * des villes connues atterrissent bien dans le cadre du pays généré.
 */

/** Largeur du repère monde. Tout le reste s'y rapporte. */
export const WORLD_W = 1000;

const RAD = Math.PI / 180;

/** Polynôme de Natural Earth I, en radians, repère mathématique. */
function raw(lambda: number, phi: number): [number, number] {
  const p2 = phi * phi;
  const p4 = p2 * p2;
  return [
    lambda * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4))),
    phi * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4))),
  ];
}

const SCALE = WORLD_W / 2 / raw(Math.PI, 0)[0];

/** Hauteur du repère monde, pôle à pôle — soit un rapport de 1,92. */
export const WORLD_H = 2 * raw(0, Math.PI / 2)[1] * SCALE;

/** Longitude/latitude en degrés → point du repère monde (y vers le bas). */
export function project(lon: number, lat: number): [number, number] {
  const [x, y] = raw(lon * RAD, lat * RAD);
  return [WORLD_W / 2 + x * SCALE, WORLD_H / 2 - y * SCALE];
}

/**
 * Latitude d'une ordonnée du repère monde. Le polynôme ne s'inverse pas en
 * forme close ; comme y décroît strictement avec la latitude, quarante pas de
 * dichotomie suffisent — le résultat sert à graduer le quadrillage, pas à
 * placer une épingle.
 */
export function latAtY(y: number): number {
  let lo = -90;
  let hi = 90;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (project(0, mid)[1] > y) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/**
 * Longitude d'une abscisse, à une latitude donnée. Les méridiens se resserrent
 * vers les pôles : la même abscisse n'est pas la même longitude à l'équateur et
 * au cercle polaire.
 */
export function lonAtX(x: number, lat: number): number {
  return (x - WORLD_W / 2) / (raw(1, lat * RAD)[0] * SCALE) / RAD;
}

/** Cadre du repère monde : [x, y, largeur, hauteur]. */
export type Box = [number, number, number, number];

/** Cadre englobant d'un rectangle géographique, échantillonné le long de ses
 *  bords — les méridiens et parallèles de Natural Earth sont courbes, projeter
 *  les quatre coins ne suffirait pas. */
export function boxOfBounds(west: number, south: number, east: number, north: number): Box {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  const add = (lon: number, lat: number) => {
    const [x, y] = project(lon, lat);
    if (x < x0) x0 = x;
    if (y < y0) y0 = y;
    if (x > x1) x1 = x;
    if (y > y1) y1 = y;
  };
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    add(west + (east - west) * t, south);
    add(west + (east - west) * t, north);
    add(west, south + (north - south) * t);
    add(east, south + (north - south) * t);
  }
  return [x0, y0, x1 - x0, y1 - y0];
}

/**
 * La mappemonde telle qu'on la cadre : de 84° N à 58° S. C'est la coupe des
 * atlas — au-delà il n'y a que la calotte polaire et l'Antarctique, et aucune
 * cuisine à y trouver.
 */
export const WORLD_VIEW: Box = [
  0,
  project(0, 84)[1],
  WORLD_W,
  project(0, -58)[1] - project(0, 84)[1],
];

/** Élargit un cadre — `f` en fraction de sa propre taille. */
export function padBox(b: Box, f: number): Box {
  const dx = b[2] * f;
  const dy = b[3] * f;
  return [b[0] - dx, b[1] - dy, b[2] + 2 * dx, b[3] + 2 * dy];
}

/** Cadre englobant d'une liste de points, avec une taille minimale. */
export function boxOfPoints(pts: readonly (readonly [number, number])[], min: number): Box {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const [x, y] of pts) {
    if (x < x0) x0 = x;
    if (y < y0) y0 = y;
    if (x > x1) x1 = x;
    if (y > y1) y1 = y;
  }
  if (!Number.isFinite(x0)) return [0, 0, min, min];
  const w = Math.max(x1 - x0, min);
  const h = Math.max(y1 - y0, min);
  return [(x0 + x1 - w) / 2, (y0 + y1 - h) / 2, w, h];
}

/**
 * Coordonnées en degrés/minutes, comme on les relève dans un carnet :
 * `21°02′N 105°51′E`. Les secondes seraient une fausse précision pour situer
 * une ville — la minute suffit, et se lit.
 */
export function formatCoords(lat: number, lon: number): string {
  const dm = (v: number, pos: string, neg: string) => {
    const deg = Math.floor(Math.abs(v));
    const min = Math.round((Math.abs(v) - deg) * 60);
    const carry = min === 60;
    return `${deg + (carry ? 1 : 0)}°${String(carry ? 0 : min).padStart(2, "0")}′${v < 0 ? neg : pos}`;
  };
  return `${dm(lat, "N", "S")} ${dm(lon, "E", "O")}`;
}
