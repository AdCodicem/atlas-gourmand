// Generates src/components/map/subdivisions.json — the inner boundaries of the
// countries the journal details (ADR 0016), and where each of their subdivisions
// lies: one entry per country, by lowercase ISO code. Given country codes, only
// those entries are written again, the others kept as they are.
//
// Usage:
//   node scripts/generate-subdivisions.mjs <ne_10m_admin_1_states_provinces.geojson> [CC…]
//
// One open source: Natural Earth 1:10m, admin-1 states and provinces
// (naturalearthdata.com, public domain). Its subdivisions share their borders
// vertex for vertex, so a border is found as the segments two of them hold in
// common — an arc, in TopoJSON's words: simplified once, both neighbors get the
// same line. Only those inner lines are kept: the coast and the border with
// another country stay the world map's (1:50m), and the sheet clips the lines
// to the country's own outline, so a line never runs out to sea.
//
// A country is described below by the rung its admin-1 units are (France's are
// its departments) and, when the journal groups them, the rung above (its
// regions, merged from their departments: Natural Earth names each one's
// region). The lines are sorted by rung — a border between two regions is the
// coarser one, a border between two departments of one region the finer — and
// projected in Natural Earth I (the world map's, mirrored once more: see
// generate-world-map.mjs), simplified, then quantized into the country's own
// integer grid, as the world map's outlines are.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const [nePath, ...only] = process.argv.slice(2);
if (!nePath) {
  console.error(
    "Usage: node scripts/generate-subdivisions.mjs <ne_10m_admin_1_states_provinces.geojson> [CC…]",
  );
  process.exit(1);
}

/**
 * The countries the journal details. `keep` picks the admin-1 units that are
 * drawn (France's overseas departments are countries of their own on the map),
 * `code` keys a unit by its ISO 3166-2 code, `parent` the unit above it, when
 * there is one — keyed by ISO 3166-2 too.
 */
const COUNTRIES = {
  FR: {
    admin: "FRA",
    keep: (p) => p.type_en === "Metropolitan department",
    code: (p) => p.iso_3166_2,
    // Natural Earth keys the regions by their old abbreviations; ISO 3166-2 by
    // the same letters, but Corsica, a territorial collectivity: FR-20R.
    parent: (p) => {
      const r = p.region_cod.trim();
      return r === "FR-COR" ? "FR-20R" : r;
    },
  },
};

/* ── Projection — exact mirror of src/components/map/projection.ts ────────── */
const WORLD_W = 1000;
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

/**
 * Simplification tolerances, in world units, as a share of the median
 * subdivision's diagonal: the lines keep what reads with a department filling
 * the sheet, the outlines only what locating a point needs.
 */
const LINE_TOL = 0.0035;
const RING_TOL = 0.012;

/** Iterative Douglas-Peucker, both endpoints kept — on a border they are the junctions. */
function simplify(pts, tol) {
  if (pts.length < 3) return pts;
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
      let t = len ? ((px - x0) * dx + (py - y0) * dy) / len : 0;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const d = (px - x0 - t * dx) ** 2 + (py - y0 - t * dy) ** 2;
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
  return pts.filter((_, i) => keep[i]);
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

function ringArea(pts) {
  let a = 0;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    a += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
  }
  return Math.abs(a) / 2;
}

const key = ([lon, lat]) => `${lon.toFixed(7)},${lat.toFixed(7)}`;

const features = JSON.parse(readFileSync(nePath, "utf8")).features;
const here = dirname(fileURLToPath(import.meta.url));
const file = join(here, "../src/components/map/subdivisions.json");
/** Each country's entry, written as JSON: one unit, one line a line. */
const entries = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};

/** A country's entry, one unit and one boundary a line. */
function format({ x, y, k, u, l }) {
  const units = Object.entries(u).map(
    ([code, unit]) => `${JSON.stringify(code)}:${JSON.stringify(unit)}`,
  );
  const rung = (lines) => `[\n${lines.map((d) => JSON.stringify(d)).join(",\n")}\n]`;
  return `{"x":${x},"y":${y},"k":${k},"u":{\n${units.join(",\n")}\n},"l":[${l.map(rung).join(",")}]}`;
}

for (const [cc, spec] of Object.entries(COUNTRIES)) {
  if (only.length && !only.includes(cc)) continue;
  const units = features
    .filter((f) => f.properties.adm0_a3 === spec.admin && spec.keep(f.properties))
    .map((f) => {
      const g = f.geometry;
      const polys = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
      // Outer rings alone: a subdivision has no holes worth a border.
      return {
        code: spec.code(f.properties),
        parent: spec.parent?.(f.properties),
        rings: polys.map((p) => p[0]),
      };
    })
    .sort((a, b) => a.code.localeCompare(b.code));
  if (!units.length) throw new Error(`${cc}: no subdivision found`);

  /* Who holds each segment: a segment two units share is a border between them. */
  const holders = new Map();
  for (const u of units) {
    for (const ring of u.rings) {
      for (let i = 1; i < ring.length; i++) {
        const a = key(ring[i - 1]);
        const b = key(ring[i]);
        if (a === b) continue;
        const k = a < b ? `${a}|${b}` : `${b}|${a}`;
        const h = holders.get(k) ?? { a: ring[i - 1], b: ring[i], who: new Set() };
        h.who.add(u.code);
        holders.set(k, h);
      }
    }
  }
  const parentOf = new Map(units.map((u) => [u.code, u.parent]));

  /* The inner segments, by the pair of units they part, then chained into
     polylines: a pair's border is one line, or a few where it is broken. */
  const byPair = new Map();
  for (const h of holders.values()) {
    if (h.who.size !== 2) continue;
    const pair = [...h.who].sort().join("|");
    (byPair.get(pair) ?? byPair.set(pair, []).get(pair)).push([h.a, h.b]);
  }

  const lines = [[], []];
  for (const [pair, segs] of [...byPair].sort(([a], [b]) => a.localeCompare(b))) {
    const [u, v] = pair.split("|");
    const rung = spec.parent && parentOf.get(u) === parentOf.get(v) ? 1 : 0;
    // Adjacency by point, then walk from an end (a point used once) or, for a
    // closed border (an enclave), from anywhere.
    const adj = new Map();
    for (const [a, b] of segs) {
      for (const [p, q] of [
        [a, b],
        [b, a],
      ]) {
        const list = adj.get(key(p)) ?? adj.set(key(p), []).get(key(p));
        list.push(q);
      }
    }
    const used = new Set();
    const segKey = (p, q) => {
      const a = key(p);
      const b = key(q);
      return a < b ? `${a}|${b}` : `${b}|${a}`;
    };
    const starts = [...adj.entries()].filter(([, l]) => l.length !== 2).map(([k]) => k);
    const walk = (from) => {
      const pts = [];
      let cur = from;
      for (;;) {
        pts.push(cur);
        const next = (adj.get(key(cur)) ?? []).find((q) => !used.has(segKey(cur, q)));
        if (!next) break;
        used.add(segKey(cur, next));
        cur = next;
      }
      return pts;
    };
    const point = new Map(segs.flat().map((p) => [key(p), p]));
    for (const s of [...starts, ...point.keys()]) {
      for (;;) {
        const pts = walk(point.get(s));
        if (pts.length < 2) break;
        lines[rung].push(pts.map(([lon, lat]) => project(lon, lat)));
      }
    }
  }

  /* Frames and tolerances, in world space. */
  const proj = units.map((u) => ({
    ...u,
    rings: u.rings.map((r) => r.map(([lon, lat]) => project(lon, lat))),
  }));
  const diags = proj
    .map((u) => {
      const b = bboxOf(u.rings.flat());
      return Math.hypot(b[2] - b[0], b[3] - b[1]);
    })
    .sort((a, b) => a - b);
  const median = diags[Math.floor(diags.length / 2)];
  const lineTol = median * LINE_TOL;
  const ringTol = median * RING_TOL;
  const k = lineTol / 3;
  const all = bboxOf(proj.flatMap((u) => u.rings.flat()));
  const gx = all[0];
  const gy = all[1];
  const q = ([x, y]) => [Math.round((x - gx) / k), Math.round((y - gy) / k)];
  const r3 = (n) => Math.round(n * 1000) / 1000;
  const boxOf = (b) => [r3(b[0]), r3(b[1]), r3(b[2] - b[0]), r3(b[3] - b[1])];

  /** A polyline in the grid: its first point, then its moves — "M12 34l5-3 4 2". */
  const encode = (pts, close) => {
    const g = [];
    for (const p of pts) {
      const c = q(p);
      const last = g[g.length - 1];
      if (!last || last[0] !== c[0] || last[1] !== c[1]) g.push(c);
    }
    if (close && g.length > 1 && g[0][0] === g[g.length - 1][0] && g[0][1] === g[g.length - 1][1])
      g.pop();
    if (g.length < (close ? 3 : 2)) return null;
    const nums = [];
    for (let i = 1; i < g.length; i++) nums.push(g[i][0] - g[i - 1][0], g[i][1] - g[i - 1][1]);
    const join = (list) => list.map((v, i) => (v < 0 || i === 0 ? "" : " ") + v).join("");
    return `M${g[0][0]} ${g[0][1]}l${join(nums)}${close ? "z" : ""}`;
  };

  const encodedLines = lines.map((rung) =>
    rung.map((pts) => encode(simplify(pts, lineTol), false)).filter(Boolean),
  );

  /* The units: each its frame (its largest landmasses — an islet of a few
     hectares doesn't widen it), its parent, and its outline for locating a
     point; then the parents, framed by their children. */
  const out = {};
  for (const u of proj) {
    const areas = u.rings.map(ringArea);
    const biggest = Math.max(...areas);
    const rings = u.rings.filter((_, i) => areas[i] >= biggest * 0.02);
    const s = rings
      .map((r) => encode(simplify(r, ringTol), true))
      .filter(Boolean)
      .join("");
    out[u.code] = { p: u.parent, b: bboxOf(rings.flat()), s };
  }
  if (spec.parent) {
    for (const u of proj) {
      const p = out[u.parent] ?? (out[u.parent] = { b: undefined });
      p.b = bboxOf(
        [
          [out[u.code].b[0], out[u.code].b[1]],
          [out[u.code].b[2], out[u.code].b[3]],
        ],
        p.b,
      );
    }
  }

  const unitsOut = Object.fromEntries(
    Object.keys(out)
      .sort()
      .map((code) => {
        const u = out[code];
        return [code, { ...(u.p && { p: u.p }), b: boxOf(u.b), ...(u.s && { s: u.s }) }];
      }),
  );
  const entry = {
    x: r3(gx),
    y: r3(gy),
    k: Math.round(k * 1e7) / 1e7,
    u: unitsOut,
    l: encodedLines,
  };
  entries[cc.toLowerCase()] = entry;
  console.log(
    `${cc}: ${units.length} units, ${encodedLines[0].length} + ${encodedLines[1].length} lines, ${Math.round(format(entry).length / 1024)} KB — world ${WORLD_W} × ${Math.round(WORLD_H * 100) / 100}`,
  );
}

// The countries regenerated replace their entries, the others are kept as they were read.
const lines = Object.keys(entries)
  .sort()
  .map((cc) => `${JSON.stringify(cc)}:${format(entries[cc])}`);
writeFileSync(file, `{\n${lines.join(",\n")}\n}\n`);
