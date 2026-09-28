/**
 * World-map projection — Natural Earth I (Tom Patterson, 2007).
 *
 * Neither the area fidelity of an equal-area projection nor the rigidity of a
 * rectangle: curved meridians, pinched poles, continents in their right
 * proportions. It is the projection of paper atlases, and it is what you
 * expect from a map folded into a travel journal.
 *
 * ⚠️ `scripts/generate-world-map.mjs` embeds the same polynomial: the outlines
 * are projected at generation time, the pins here, at render time — and both
 * must land in the same coordinate space. `projection.test.ts` checks that
 * known cities do land inside the generated country's frame.
 */

/** Width of world space. Everything else is relative to it. */
export const WORLD_W = 1000;

const RAD = Math.PI / 180;

/** Natural Earth I polynomial, in radians, in mathematical axes. */
function raw(lambda: number, phi: number): [number, number] {
  const p2 = phi * phi;
  const p4 = p2 * p2;
  return [
    lambda * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4))),
    phi * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4))),
  ];
}

const SCALE = WORLD_W / 2 / raw(Math.PI, 0)[0];

/** Height of world space, pole to pole — a ratio of 1.92. */
export const WORLD_H = 2 * raw(0, Math.PI / 2)[1] * SCALE;

/** Longitude/latitude in degrees → point in world space (y pointing down). */
export function project(lon: number, lat: number): [number, number] {
  const [x, y] = raw(lon * RAD, lat * RAD);
  return [WORLD_W / 2 + x * SCALE, WORLD_H / 2 - y * SCALE];
}

/**
 * Latitude of a world-space y. The polynomial has no closed-form inverse;
 * since y strictly decreases with latitude, forty bisection steps are enough —
 * the result is used to graduate the graticule, not to place a pin.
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
 * Longitude of an x, at a given latitude. Meridians converge toward the poles:
 * the same x is not the same longitude at the equator and at the polar circle.
 */
export function lonAtX(x: number, lat: number): number {
  return (x - WORLD_W / 2) / (raw(1, lat * RAD)[0] * SCALE) / RAD;
}

/** A frame in world space: [x, y, width, height]. */
export type Box = [number, number, number, number];

/** Bounding frame of a geographic rectangle, sampled along its edges —
 *  Natural Earth's meridians and parallels are curved, so projecting the four
 *  corners would not be enough. */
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
 * The world map as it is framed: from 84° N to 58° S. That is the atlases' cut
 * — beyond it there is only the polar ice cap and Antarctica, and no cuisine
 * to be found there.
 */
export const WORLD_VIEW: Box = [
  0,
  project(0, 84)[1],
  WORLD_W,
  project(0, -58)[1] - project(0, 84)[1],
];

/** Widens a frame — `f` as a fraction of its own size. */
export function padBox(b: Box, f: number): Box {
  const dx = b[2] * f;
  const dy = b[3] * f;
  return [b[0] - dx, b[1] - dy, b[2] + 2 * dx, b[3] + 2 * dy];
}

/** Bounding frame of a list of points, with a minimum size. */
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
 * Coordinates in degrees/minutes, the way you note them down in a journal:
 * `21°02′N 105°51′E`. Seconds would be false precision for locating a city —
 * the minute is enough, and it reads.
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
