// Generates src/components/map/world-map.generated.ts — the country outlines
// of AtlasMap's world map.
//
// Usage:
//   node scripts/generate-world-map.mjs <countries-50m.json> <ne_50m_admin_0_countries.geojson>
//
// Two open sources, both derived from Natural Earth 1:50m
// (naturalearthdata.com, public domain):
//   • world-atlas (https://github.com/topojson/world-atlas) for the geometry,
//     in TopoJSON — that is, as *shared arcs*: the border between Viêt Nam and
//     Laos is a single polyline, referenced by both countries. That is why it
//     is used here: simplifying each country separately, as GeoJSON would,
//     misaligns shared borders and lets the sea color show through between two
//     neighbors as soon as you zoom in.
//   • Natural Earth as GeoJSON for the attributes world-atlas doesn't carry:
//     French name, continent, ISO 2 code, label anchor point.
// Joined on the numeric ISO 3166-1 code.
//
// Each country is cut at the antimeridian, projected (Natural Earth I),
// simplified, stripped of its negligible islets, then quantized into ITS own
// integer grid: the deltas fit in two or three digits, and precision stays
// proportional to the country — a micro-state keeps as much detail at full
// zoom as a continent. The outline is placed back in the world by the
// `translate(x y) scale(k)` emitted with it.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const [topoPath, nePath] = process.argv.slice(2);
if (!topoPath || !nePath) {
  console.error(
    "Usage: node scripts/generate-world-map.mjs <countries-50m.json> <ne_50m_admin_0_countries.geojson>",
  );
  process.exit(1);
}

/* ── Projection — exact mirror of src/components/map/projection.ts ──────────
   Any change here must be carried over there: projection.test.ts checks that
   the pins, projected at runtime, do land inside the frames emitted
   here. */
const WORLD_W = 1000;
/** Simplification tolerance, as a fraction of the country's diagonal. */
const TOL = 0.0026;

function neRaw(lambda, phi) {
  const p2 = phi * phi;
  const p4 = p2 * p2;
  return [
    lambda * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4))),
    phi * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4))),
  ];
}
const RAD = Math.PI / 180;
const SCALE = WORLD_W / 2 / neRaw(Math.PI, 0)[0];
const WORLD_H = 2 * neRaw(0, Math.PI / 2)[1] * SCALE;
function project(lon, lat) {
  const [x, y] = neRaw(lon * RAD, lat * RAD);
  return [WORLD_W / 2 + x * SCALE, WORLD_H / 2 - y * SCALE];
}

/* ── Geometry ──────────────────────────────────────────────────────────── */
function ringArea(pts) {
  let a = 0;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    a += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
  }
  return Math.abs(a) / 2;
}

function bboxOf(pts, box) {
  const b = box ?? [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, y] of pts) {
    if (x < b[0]) b[0] = x;
    if (y < b[1]) b[1] = y;
    if (x > b[2]) b[2] = x;
    if (y > b[3]) b[3] = y;
  }
  return b;
}

const diagOf = (b) => Math.hypot(b[2] - b[0], b[3] - b[1]);

/**
 * Cuts a ring that straddles the antimeridian.
 *
 * Natural Earth clips most countries at ±180°, but not all: Russia has a
 * single ring, which restarts from −180 for Chukotka, and so does Fiji.
 * Projected as-is, it crosses the whole map as a long stray triangle whose
 * area dwarfs that of the real landmasses — dropping it, as we used to,
 * erased the whole of Russia from the world map.
 *
 * So we follow the thread: at every jump of more than 180° we add ±360, which
 * makes the longitude continuous even if it runs off the map, then we cut it
 * again into 360° windows brought back into [−180, 180]. Chukotka reappears at
 * the left edge, as in an atlas.
 */
function unwrap(ll) {
  const cont = [];
  let off = 0;
  let lo = Infinity;
  let hi = -Infinity;
  for (let i = 0; i < ll.length; i++) {
    if (i) {
      const d = ll[i][0] - ll[i - 1][0];
      if (d > 180) off -= 360;
      else if (d < -180) off += 360;
    }
    const lon = ll[i][0] + off;
    if (lon < lo) lo = lon;
    if (lon > hi) hi = lon;
    cont.push([lon, ll[i][1]]);
  }
  if (lo >= -180 && hi <= 180) return [ll];
  const out = [];
  for (let k = Math.floor((lo + 180) / 360); k <= Math.floor((hi + 180) / 360); k++) {
    const piece = clipX(clipX(cont, -180 + 360 * k, 1), 180 + 360 * k, -1);
    if (piece.length >= 4) out.push(piece.map(([x, y]) => [x - 360 * k, y]));
  }
  return out;
}

/** Sutherland–Hodgman against a meridian: `dir` +1 keeps the east, −1 the west. */
function clipX(pts, x0, dir) {
  if (!pts.length) return pts;
  const inside = (p) => dir * (p[0] - x0) >= 0;
  const cut = (a, b) => [x0, a[1] + ((x0 - a[0]) / (b[0] - a[0])) * (b[1] - a[1])];
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[(i + pts.length - 1) % pts.length];
    const b = pts[i];
    if (inside(b)) {
      if (!inside(a)) out.push(cut(a, b));
      out.push(b);
    } else if (inside(a)) {
      out.push(cut(a, b));
    }
  }
  return out;
}

/**
 * Iterative Douglas-Peucker — the Canadian coastlines overflow the stack when
 * recursive. Both endpoints are always kept: on a TopoJSON arc they are the
 * junctions, the points by which neighboring countries hold on to each other.
 * Returns the mask of kept points (`null` = keep everything): the measuring is
 * done on the projected arc, the cut applies to the arc in degrees.
 */
function simplifyMask(pts, tol) {
  if (pts.length < 3) return null;
  const keep = new Uint8Array(pts.length);
  keep[0] = 1;
  keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  const t2 = tol * tol;
  while (stack.length) {
    const [i0, i1] = stack.pop();
    if (i1 - i0 < 2) continue;
    const [x0, y0] = pts[i0];
    const [x1, y1] = pts[i1];
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = dx * dx + dy * dy;
    let far = -1;
    let best = t2;
    for (let i = i0 + 1; i < i1; i++) {
      const [px, py] = pts[i];
      let d;
      if (len === 0) {
        d = (px - x0) ** 2 + (py - y0) ** 2;
      } else {
        let t = ((px - x0) * dx + (py - y0) * dy) / len;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        d = (px - x0 - t * dx) ** 2 + (py - y0 - t * dy) ** 2;
      }
      if (d > best) {
        best = d;
        far = i;
      }
    }
    if (far > 0) {
      keep[far] = 1;
      stack.push([i0, far], [far, i1]);
    }
  }
  return keep;
}

/* ── TopoJSON ──────────────────────────────────────────────────────────── */
const topo = JSON.parse(readFileSync(topoPath, "utf8"));
const [sx, sy] = topo.transform.scale;
const [tx, ty] = topo.transform.translate;

/* Dequantized arcs, kept in degrees: that is where, and not in the projected
   plane, the antimeridian gets cut. The projected copy is only used for
   measuring — the simplification tolerance is in world pixels. */
const arcsLL = topo.arcs.map((deltas) => {
  let x = 0;
  let y = 0;
  return deltas.map(([dx, dy]) => {
    x += dx;
    y += dy;
    return [x * sx + tx, y * sy + ty];
  });
});
const arcsXY = arcsLL.map((a) => a.map(([lon, lat]) => project(lon, lat)));

/** Assembles a ring from arc indices (negative = arc walked backward). */
function ring(indices, source) {
  const pts = [];
  for (const i of indices) {
    const arc = i < 0 ? source[~i].slice().reverse() : source[i];
    // The last point of an arc is the first of the next one: we lay it down
    // only once, otherwise simplification sees duplicates.
    for (let j = pts.length ? 1 : 0; j < arc.length; j++) pts.push(arc[j]);
  }
  return pts;
}

/** A polygon's rings, cut at the antimeridian, then projected. */
function worldRings(indices, source) {
  return unwrap(ring(indices, source)).map((r) => r.map(([lon, lat]) => project(lon, lat)));
}

const polysOf = (g) => (g.type === "Polygon" ? [g.arcs] : g.type === "MultiPolygon" ? g.arcs : []);

/* ── Natural Earth attributes, joined on the numeric ISO ───────────────── */
const CONTINENTS = {
  Africa: "africa",
  Asia: "asia",
  Europe: "europe",
  Oceania: "oceania",
  "North America": "americas",
  "South America": "americas",
};
// The numeric ISO alone is not enough: several entities share one (the Ashmore
// Islands carry Australia's, and would overwrite the whole continent). The
// English name, identical on both sides since both datasets derive from
// Natural Earth, decides first.
const byName = new Map();
const byIso = new Map();
for (const f of JSON.parse(readFileSync(nePath, "utf8")).features) {
  const p = f.properties;
  byName.set(p.NAME, p);
  for (const key of [p.ISO_N3, p.ISO_N3_EH]) {
    const id = key && key !== "-099" ? String(Number(key)) : null;
    if (id && !byIso.has(id)) byIso.set(id, p);
  }
}

/* ── Overseas regions, places of their own ──────────────────────────────
   France's five overseas regions (DROM) are a country's rung on the
   journal's map — a recipe from Guadeloupe is pinned, framed and filed under
   the Caribbean, never grouped with Paris (ADR 0016). Natural Earth draws
   them inside France's multipolygon: each landmass whose first point falls
   in one of these boxes (degrees: west, south, east, north) becomes an entry
   of its own, keyed by its ISO 3166-1 code, and France keeps the rest —
   Europe alone, Corsica included. */
const OVERSEAS = {
  FR: [
    {
      iso: "GP",
      name: "Guadeloupe",
      fr: "Guadeloupe",
      continent: "North America",
      box: [-62, 15.7, -60.8, 16.7],
      label: [-61.55, 16.2],
    },
    {
      iso: "MQ",
      name: "Martinique",
      fr: "Martinique",
      continent: "North America",
      box: [-61.4, 14.3, -60.7, 15],
      label: [-61.0, 14.65],
    },
    {
      iso: "GF",
      name: "French Guiana",
      fr: "Guyane",
      continent: "South America",
      box: [-55, 1.9, -51.2, 6],
      label: [-53.1, 4.0],
    },
    {
      iso: "RE",
      name: "Réunion",
      fr: "La Réunion",
      continent: "Africa",
      box: [55, -21.6, 56, -20.7],
      label: [55.5, -21.1],
    },
    {
      iso: "YT",
      name: "Mayotte",
      fr: "Mayotte",
      continent: "Africa",
      box: [44.8, -13.2, 45.5, -12.5],
      label: [45.13, -12.82],
    },
  ],
};

/** The first point of a polygon's outer ring, in degrees. */
function firstPoint(poly) {
  const i = poly[0][0];
  return (i < 0 ? arcsLL[~i] : arcsLL[i])[i < 0 ? arcsLL[~i].length - 1 : 0];
}

/** A country's polygons, its overseas regions split off into entries of their own. */
function splitOverseas(p, polys) {
  const parts = OVERSEAS[p.ISO_A2_EH] ?? OVERSEAS[p.ISO_A2];
  if (!parts) return [{ p, polys }];
  const out = parts.map((o) => ({
    p: {
      NAME: o.name,
      NAME_FR: o.fr,
      ISO_A2_EH: o.iso,
      ISO_A2: o.iso,
      CONTINENT: o.continent,
      LABEL_X: o.label[0],
      LABEL_Y: o.label[1],
    },
    polys: [],
  }));
  const home = { p, polys: [] };
  for (const poly of polys) {
    const [lon, lat] = firstPoint(poly);
    const i = parts.findIndex(
      ({ box: [w, s, e, n] }) => lon >= w && lon <= e && lat >= s && lat <= n,
    );
    (i < 0 ? home : out[i]).polys.push(poly);
  }
  return [home, ...out.filter((o) => o.polys.length)];
}

/* ── Pass 1: tolerance of each country, then of each arc ───────────────── */
const selected = [];
for (const g of topo.objects.countries.geometries) {
  const joined = byName.get(g.properties?.name) ?? byIso.get(String(Number(g.id)));
  if (!joined || !CONTINENTS[joined.CONTINENT]) continue; // Antarctica, "Seven seas", unjoined countries
  for (const { p, polys } of splitOverseas(joined, polysOf(g))) {
    const continent = CONTINENTS[p.CONTINENT];
    if (!polys.length) continue;

    // The tolerance is set by the largest landmass — the one with the largest
    // *area*, not the widest extent: once Russia is cut at the antimeridian, it
    // is the Eurasian block that must set it, not the piece of Chukotka left
    // wide at the other end of the map.
    let main = 0;
    let widest = 0;
    for (const poly of polys) {
      for (const r of worldRings(poly[0], arcsLL)) {
        const a = ringArea(r);
        if (a > widest) {
          widest = a;
          main = diagOf(bboxOf(r));
        }
      }
    }
    selected.push({ p, continent, polys, tol: Math.max(main * TOL, 0.002) });
  }
}

const arcTol = new Float64Array(arcsLL.length).fill(Infinity);
for (const c of selected) {
  for (const poly of c.polys) {
    for (const r of poly) {
      for (const i of r) {
        const k = i < 0 ? ~i : i;
        if (c.tol < arcTol[k]) arcTol[k] = c.tol;
      }
    }
  }
}
// Each arc is simplified only once, at the tolerance of the smallest country
// that rests on it: both neighbors therefore get exactly the same line.
const thin = arcsLL.map((a, i) => {
  if (arcTol[i] === Infinity) return a;
  const keep = simplifyMask(arcsXY[i], arcTol[i]);
  return keep ? a.filter((_, j) => keep[j]) : a;
});

/* ── Pass 2: output ────────────────────────────────────────────────────── */
const out = {};
const dropped = [];

for (const { p, continent, polys, tol } of selected) {
  let rings = [];
  for (const poly of polys) {
    for (const r of poly) rings.push(...worldRings(r, thin));
  }
  rings = rings.filter((r) => r.length >= 3);

  const areas = rings.map(ringArea);
  const biggest = Math.max(0, ...areas);
  // An islet counts if it carries weight in its country (1 ‰ of the largest
  // landmass) or if it shows at world scale. Without that, archipelagos lose
  // their shape — Indonesia and the Philippines are nothing but islets.
  rings = rings.filter((_, i) => areas[i] >= Math.max(biggest * 0.001, 0.005));
  if (!rings.length) {
    dropped.push(p.NAME);
    continue;
  }

  let full = [Infinity, Infinity, -Infinity, -Infinity];
  for (const r of rings) full = bboxOf(r, full);

  // Camera frame: far-flung territories (Alaska, French Guiana, Chukotka) must
  // not pull the view back out to the middle of the ocean. Only the landmasses
  // close to Natural Earth's anchor point are kept.
  const anchor =
    p.LABEL_X != null && p.LABEL_Y != null
      ? project(p.LABEL_X, p.LABEL_Y)
      : [(full[0] + full[2]) / 2, (full[1] + full[3]) / 2];
  let cam = null;
  for (const r of rings) {
    const b = bboxOf(r);
    const holds = anchor[0] >= b[0] && anchor[0] <= b[2] && anchor[1] >= b[1] && anchor[1] <= b[3];
    const near =
      Math.abs((b[0] + b[2]) / 2 - anchor[0]) < WORLD_W * 0.12 &&
      Math.abs((b[1] + b[3]) / 2 - anchor[1]) < WORLD_H * 0.22;
    if (!near && !holds) continue;
    cam = cam
      ? [
          Math.min(cam[0], b[0]),
          Math.min(cam[1], b[1]),
          Math.max(cam[2], b[2]),
          Math.max(cam[3], b[3]),
        ]
      : b.slice();
  }
  if (!cam) cam = full.slice();

  // Local integer grid: whole numbers, relative deltas, the "-" sign itself
  // doubling as the separator — hence no commas. Its step is a third of the
  // simplification tolerance: rounding never eats the detail simplification
  // kept, and never pays for precision it has already thrown away. A far-flung
  // territory then falls outside the country's grid — its coordinates are
  // longer, but there is only a handful of them.
  const k = tol / 3;
  let cx = 0;
  let cy = 0;
  let d = "";
  for (const r of rings) {
    const nums = [];
    let start = null;
    for (const [x, y] of r) {
      const ix = Math.round((x - full[0]) / k);
      const iy = Math.round((y - full[1]) / k);
      if (start === null) start = [ix, iy];
      nums.push(ix - cx, iy - cy);
      cx = ix;
      cy = iy;
    }
    // `m` swallows the first pair as a moveto, the following ones as linetos.
    d += "m" + nums.map((v, i) => (v < 0 || i === 0 ? "" : " ") + v).join("") + "z";
    // After `z`, the current point goes back to the start of the subpath.
    [cx, cy] = start;
  }

  const r3 = (n) => Math.round(n * 1000) / 1000;
  const iso = [p.ISO_A2_EH, p.ISO_A2].find((c) => /^[A-Z]{2}$/.test(c ?? ""));
  const code = iso ? iso.toLowerCase() : "x-" + p.NAME.toLowerCase().replace(/[^a-z]+/g, "-");
  // Several entities share one ISO 2 code (Australia and its Indian Ocean
  // territories): the country keeps the key, its confetti don't.
  const area = rings.reduce((t, r) => t + ringArea(r), 0);
  if (out[code] && out[code].a >= area) continue;
  out[code] = {
    a: area,
    n: p.NAME_FR || p.NAME,
    e: p.NAME,
    c: continent,
    x: r3(full[0]),
    y: r3(full[1]),
    k: Math.round(k * 1e6) / 1e6,
    b: [r3(cam[0]), r3(cam[1]), r3(cam[2] - cam[0]), r3(cam[3] - cam[1])],
    d,
  };
}

const here = dirname(fileURLToPath(import.meta.url));
const codes = Object.keys(out).sort();
const body = codes
  .map((cc) => {
    const c = out[cc];
    return `  "${cc}": { n: ${JSON.stringify(c.n)}, e: ${JSON.stringify(c.e)}, c: "${c.c}", x: ${c.x}, y: ${c.y}, k: ${c.k}, b: [${c.b.join(", ")}], d: "${c.d}" },`;
  })
  .join("\n");

writeFileSync(
  join(here, "../src/components/map/world-map.generated.ts"),
  `// Generated by scripts/generate-world-map.mjs — do not edit by hand.
// Borders derived from Natural Earth 1:50m (naturalearthdata.com, public
// domain) via world-atlas. Outlines projected in Natural Earth I, simplified
// along shared arcs, then quantized into each country's own integer grid —
// its step is a third of the simplification tolerance. The transform
// translate(x y) scale(k) places them back in world space,
// ${WORLD_W} × ${Math.round(WORLD_H * 100) / 100}.
import type { WorldCountry } from "./geo";

// prettier-ignore
export const WORLD_COUNTRIES: Record<string, WorldCountry> = {
${body}
};
`,
);
console.log(
  `${codes.length} countries written, ${dropped.length} skipped${dropped.length ? ` (${dropped.join(", ")})` : ""} — world ${WORLD_W} × ${Math.round(WORLD_H * 100) / 100}`,
);
