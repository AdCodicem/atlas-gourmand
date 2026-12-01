// Traces a place sign — a world zone's or a country's outline on the 24 grid — from the world
// map's own borders (src/components/map/world-map.generated.ts, Natural Earth 1:50m), and can
// write it into src/components/explore/outlines.ts.
//
// Usage:
//   node scripts/trace-outline.mjs <iso,iso,…> [options]
//
//   A country's far-flung territories are left out (anything outside the frame of the countries'
//   mainlands). A code prefixed with `+` only lends what of it lies inside that frame: `+fr` gives
//   South America French Guiana without France.
//
//   --detail <n>       points in the outline, all shapes together (default 48, the place signs'
//                      level): 30 reads as a pebble, 48 as a coastline, 100+ gets jagged at 20 px
//   --keep <f>         keep every landmass at least f × the largest (default 1: the largest only,
//                      islands dropped). The Caribbean would need 0.05 to keep its islands
//   --center <lon,lat> the center of the local projection (default: the middle of the
//                      countries' mainlands)
//   --close <px>      gaps closed between neighbors, in raster pixels (default 2)
//   --preview <file>   write an HTML sheet showing the outline at several levels of detail —
//                      at 20, 24 and 48 px and large — beside the one in outlines.ts, to choose
//   --levels <n,n,…>   the levels the sheet shows (default 24,36,48,60,80,110)
//   --write <key>      write the outline into outlines.ts: a zone id (`caribbean`) goes to
//                      ZONE_OUTLINES, an ISO code (`VN`) to COUNTRY_OUTLINES — replaced if the
//                      key is there, added at the end otherwise
//
// Examples:
//   node scripts/trace-outline.mjs ht,do --preview hispaniola.html
//   node scripts/trace-outline.mjs ht,do --detail 48 --write caribbean
//   node scripts/trace-outline.mjs ar,bo,br,cl,co,ec,gy,pe,py,sr,uy,ve,+fr --write south-america
//
// How: the countries' rings are taken back to longitude/latitude and reprojected around the place
// (Lambert azimuthal equal-area — the world map's Natural Earth I would shear Japan or Alaska),
// rasterized together (so shared borders vanish), small gaps between neighbors closed, the
// landmasses kept, their boundary followed pixel by pixel, then simplified (Douglas–Peucker,
// tightened until the point budget holds) and fitted into the 24 grid with a 2-unit margin,
// centered. Nothing but Node.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const MAP = join(root, "src/components/map/world-map.generated.ts");
const OUTLINES = join(root, "src/components/explore/outlines.ts");

/* ── Arguments ─────────────────────────────────────────────────────────── */

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const codes = (args[0] ?? "").toLowerCase().split(",").filter(Boolean);
if (!codes.length || codes[0].startsWith("--")) {
  console.error(
    "Usage: node scripts/trace-outline.mjs <iso,iso,…> [--detail n] [--keep f] [--close px] [--preview file] [--levels n,n] [--write key]",
  );
  process.exit(1);
}
const detail = Number(opt("detail", 48));
const keep = Number(opt("keep", 1));
const close = Number(opt("close", 2));
const preview = opt("preview");
const levels = opt("levels", "24,36,48,60,80,110").split(",").map(Number);
const writeKey = opt("write");

/* ── The countries' rings, back in world space ─────────────────────────── */

const map = readFileSync(MAP, "utf8");

/** A country's rings: its path's relative moves, through translate(x y) scale(k). */
function countryRings(cc) {
  const m = map.match(
    // nosemgrep: javascript.lang.security.audit.detect-non-literal-regexp.detect-non-literal-regexp -- cc is an ISO code from this script's own arguments, run by hand.
    new RegExp(`"${cc}": \\{[^\\n]*?x: ([\\d.]+), y: ([\\d.]+), k: ([\\d.]+),[^\\n]*?d: "([^"]+)"`),
  );
  if (!m) throw new Error(`No country « ${cc} » in the world map`);
  const [x, y, k, d] = [Number(m[1]), Number(m[2]), Number(m[3]), m[4]];
  const rings = [];
  let cur = [0, 0];
  let start = [0, 0];
  for (const part of d.match(/[mz]|[^mz]+/g)) {
    if (part === "z") cur = start;
    if (part === "m" || part === "z") continue;
    const nums = part.match(/-?\d+(?:\.\d+)?/g).map(Number);
    const pts = [];
    for (let i = 0; i < nums.length; i += 2) {
      cur = [cur[0] + nums[i], cur[1] + nums[i + 1]];
      pts.push(cur);
    }
    start = pts[0];
    rings.push(pts.map(([px, py]) => [x + k * px, y + k * py]));
  }
  return rings;
}

/* The frame: the bounding box of each country's mainland (its largest ring), with a margin. Rings
   outside it are far-flung territories — the Azores, Alaska, French Guiana — and are left out, so
   they neither shrink the raster nor sneak into the sign. A `+` country doesn't widen the frame:
   it only lends what of it lies inside (`+fr` gives South America French Guiana, not France). */
const area = (r) =>
  Math.abs(
    r.reduce((s, p, i) => s + p[0] * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * p[1], 0),
  ) / 2;
const box = (pts) => {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};
const lent = codes.filter((c) => c.startsWith("+")).map((c) => c.slice(1));
const own = codes.filter((c) => !c.startsWith("+"));
if (!own.length) throw new Error("At least one country must not be lent (+)");
const mainlands = own.map((cc) => countryRings(cc).reduce((a, b) => (area(b) > area(a) ? b : a)));
const [fx0, fy0, fx1, fy1] = box(mainlands.flat());
const margin = 0.05 * Math.max(fx1 - fx0, fy1 - fy0);
const inFrame = (r) => {
  const [a, b, c, d] = box(r);
  return c >= fx0 - margin && a <= fx1 + margin && d >= fy0 - margin && b <= fy1 + margin;
};
const worldRings = [...own, ...lent].flatMap(countryRings).filter(inFrame);

/* ── Undistorted: back to degrees, then a projection centered on the place ──
   The world map is in Natural Earth I, which shears what lies far from its central meridian —
   Japan leans, Alaska sprawls. So each point goes back to longitude/latitude (the polynomial is
   mirrored from src/components/map/projection.ts) and is reprojected in a Lambert azimuthal
   equal-area projection centered on the place: no shear at the center, little anywhere a zone
   reaches. */
const RAD = Math.PI / 180;
const neRaw = (lambda, phi) => {
  const p2 = phi * phi;
  const p4 = p2 * p2;
  return [
    lambda * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4))),
    phi * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4))),
  ];
};
const NE_SCALE = 1000 / 2 / neRaw(Math.PI, 0)[0];
const NE_H = 2 * neRaw(0, Math.PI / 2)[1] * NE_SCALE;
/** A world-map point → [lon, lat] in degrees: latitude by bisection (y depends on it alone). */
const unproject = ([x, y]) => {
  let lo = -90;
  let hi = 90;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (NE_H / 2 - neRaw(0, mid * RAD)[1] * NE_SCALE > y) lo = mid;
    else hi = mid;
  }
  const lat = (lo + hi) / 2;
  return [(x - 500) / (neRaw(1, lat * RAD)[0] * NE_SCALE) / RAD, lat];
};
const degRings = worldRings.map((r) => r.map(unproject));
const [lon0, lat0] = (() => {
  if (opt("center")) return opt("center").split(",").map(Number);
  const [a, b, c, d] = box(mainlands.flat().map(unproject));
  return [(a + c) / 2, (b + d) / 2];
})();
/** Lambert azimuthal equal-area centered on [lon0, lat0], north up (y pointing down). */
const local = ([lon, lat]) => {
  const [l, p, p0] = [(lon - lon0) * RAD, lat * RAD, lat0 * RAD];
  const k = Math.sqrt(
    2 / (1 + Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l)),
  );
  return [
    k * Math.cos(p) * Math.sin(l),
    -k * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l)),
  ];
};
const rings = degRings.map((r) => r.map(local));

/* ── Raster: union, gaps closed ────────────────────────────────────────── */

const xs = rings.flat().map((p) => p[0]);
const ys = rings.flat().map((p) => p[1]);
const span0 = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
const RES = span0 / 900; // the larger side ≈ 900 px
const x0 = Math.min(...xs) - 4 * RES;
const y0 = Math.min(...ys) - 4 * RES;
const W = Math.ceil((Math.max(...xs) - x0) / RES) + 8;
const H = Math.ceil((Math.max(...ys) - y0) / RES) + 8;
let grid = new Uint8Array(W * H);

for (const ring of rings) {
  const e = ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length];
    return [(a[0] - x0) / RES, (a[1] - y0) / RES, (b[0] - x0) / RES, (b[1] - y0) / RES];
  });
  for (let row = 0; row < H; row++) {
    const yc = row + 0.5;
    const xi = [];
    for (const [ax, ay, bx, by] of e)
      if ((ay <= yc && yc < by) || (by <= yc && yc < ay))
        xi.push(ax + ((yc - ay) * (bx - ax)) / (by - ay));
    xi.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xi.length; i += 2)
      for (
        let c = Math.max(0, Math.ceil(xi[i] - 0.5));
        c <= Math.min(W - 1, Math.floor(xi[i + 1] - 0.5));
        c++
      )
        grid[row * W + c] = 1;
  }
}

/** Square dilation (grow) or erosion (shrink) of radius r, done row then column. */
function morph(g, grow, r) {
  const pass = (src, horizontal) => {
    const out = new Uint8Array(W * H);
    for (let yy = 0; yy < H; yy++)
      for (let xx = 0; xx < W; xx++) {
        let v = grow ? 0 : 1;
        for (let d = -r; d <= r; d++) {
          const x2 = horizontal ? xx + d : xx;
          const y2 = horizontal ? yy : yy + d;
          const inside = x2 >= 0 && x2 < W && y2 >= 0 && y2 < H ? src[y2 * W + x2] : 0;
          if (grow ? inside : !inside) {
            v = grow ? 1 : 0;
            break;
          }
        }
        out[yy * W + xx] = v;
      }
    return out;
  };
  return pass(pass(g, true), false);
}
if (close > 0) grid = morph(morph(grid, true, close), false, close);

/* ── Landmasses and their boundaries ───────────────────────────────────── */

const label = new Int32Array(W * H);
const sizes = [0];
const firsts = [null];
for (let i = 0; i < W * H; i++) {
  if (!grid[i] || label[i]) continue;
  const n = sizes.length;
  let size = 0;
  const stack = [i];
  label[i] = n;
  firsts.push([i % W, Math.floor(i / W)]);
  while (stack.length) {
    const j = stack.pop();
    size++;
    const jx = j % W;
    for (const k of [j - W, j + W, jx > 0 ? j - 1 : -1, jx < W - 1 ? j + 1 : -1])
      if (k >= 0 && k < W * H && grid[k] && !label[k]) {
        label[k] = n;
        stack.push(k);
      }
  }
  sizes.push(size);
}
const biggest = Math.max(...sizes);
const kept = sizes.map((s, n) => n).filter((n) => n > 0 && sizes[n] >= keep * biggest);

/** Follows a landmass's outer boundary along pixel corners, the land on the right. */
function trace(n) {
  const cell = (px, py) => px >= 0 && px < W && py >= 0 && py < H && label[py * W + px] === n;
  const dirs = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ];
  const [sx, sy] = firsts[n];
  let [cx, cy] = [sx, sy];
  let di = 0;
  const pts = [[cx, cy]];
  do {
    for (const turn of [1, 0, 3, 2]) {
      const nd = (di + turn) % 4;
      const [dx, dy] = dirs[nd];
      const [r, l] =
        dx === 1
          ? [cell(cx, cy), cell(cx, cy - 1)]
          : dx === -1
            ? [cell(cx - 1, cy - 1), cell(cx - 1, cy)]
            : dy === 1
              ? [cell(cx - 1, cy), cell(cx, cy)]
              : [cell(cx, cy - 1), cell(cx - 1, cy - 1)];
      if (r && !l) {
        di = nd;
        cx += dx;
        cy += dy;
        break;
      }
    }
    pts.push([cx, cy]);
  } while (cx !== sx || cy !== sy);
  return pts.slice(0, -1).map(([px, py]) => [x0 + px * RES, y0 + py * RES]);
}
const shapes = kept.map(trace);

/* ── Simplify and fit into the 24 grid ─────────────────────────────────── */

function douglasPeucker(p, eps) {
  if (p.length < 3) return p;
  const [a, b] = [p[0], p[p.length - 1]];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9;
  let far = -1;
  let at = 0;
  for (let i = 1; i < p.length - 1; i++) {
    const d =
      Math.abs((b[1] - a[1]) * p[i][0] - (b[0] - a[0]) * p[i][1] + b[0] * a[1] - b[1] * a[0]) / len;
    if (d > far) [far, at] = [d, i];
  }
  return far > eps
    ? [...douglasPeucker(p.slice(0, at + 1), eps).slice(0, -1), ...douglasPeucker(p.slice(at), eps)]
    : [a, b];
}

/** A closed ring, simplified: cut at its farthest point from the start, both halves simplified. */
function simplifyRing(ring, eps) {
  let far = 0;
  ring.forEach((p, i) => {
    if (
      Math.hypot(p[0] - ring[0][0], p[1] - ring[0][1]) >
      Math.hypot(ring[far][0] - ring[0][0], ring[far][1] - ring[0][1])
    )
      far = i;
  });
  return [
    ...douglasPeucker(ring.slice(0, far + 1), eps).slice(0, -1),
    ...douglasPeucker([...ring.slice(far), ring[0]], eps).slice(0, -1),
  ];
}

const all = shapes.flat();
const bx0 = Math.min(...all.map((p) => p[0]));
const bx1 = Math.max(...all.map((p) => p[0]));
const by0 = Math.min(...all.map((p) => p[1]));
const by1 = Math.max(...all.map((p) => p[1]));
const span = Math.max(bx1 - bx0, by1 - by0);
const s = 20 / span;
const ox = 2 + (20 - (bx1 - bx0) * s) / 2;
const oy = 2 + (20 - (by1 - by0) * s) / 2;
const total = shapes.reduce((n, sh) => n + sh.length, 0);

/** The outline as path data, with `points` points across its shapes (each its share, 4 at least). */
function outline(points) {
  return shapes
    .map((ring) => {
      const budget = Math.max(4, Math.round((points * ring.length) / total));
      let eps = span * 0.0005;
      let simp = simplifyRing(ring, eps);
      while (simp.length > budget) simp = simplifyRing(ring, (eps *= 1.1));
      const pts = simp.map(
        ([px, py]) => `${((px - bx0) * s + ox).toFixed(1)} ${((py - by0) * s + oy).toFixed(1)}`,
      );
      return `M${pts.join("L")}z`;
    })
    .join("");
}

/* ── Output ────────────────────────────────────────────────────────────── */

const path = outline(detail);
console.log(path);
console.error(`${shapes.length} shape(s), ${path.split(/[ML]/).length - 1} points`);

const table = readFileSync(OUTLINES, "utf8");
// nosemgrep: javascript.lang.security.audit.detect-non-literal-regexp.detect-non-literal-regexp -- key is a zone or country key of the outlines table, never user input.
const entryRe = (key) => new RegExp(`(\\n  "?${key}"?:\\s*\\n?\\s*")(M[^"]+)(")`);

if (preview) {
  const current = writeKey && table.match(entryRe(writeKey))?.[2];
  const svg = (d, size) =>
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  const row = (title, d) =>
    `<tr><th>${title}<small>${d.split(/[ML]/).length - 1} points</small></th>${[20, 24, 48, 200].map((n) => `<td>${svg(d, n)}</td>`).join("")}</tr>`;
  const rows = [
    ...(current ? [row("outlines.ts", current)] : []),
    ...[...new Set([...levels, detail])]
      .sort((a, b) => a - b)
      .map((n) => row(`--detail ${n}`, outline(n))),
  ];
  writeFileSync(
    preview,
    `<!doctype html><meta charset="utf-8"><title>${codes.join(", ")}</title>
<style>body{font:14px system-ui;background:#f5eedd;color:#2b2520;margin:24px}table{border-collapse:collapse}th,td{padding:10px 16px;border-bottom:1px solid #d9cfb8;text-align:left;vertical-align:middle}th small{display:block;font-weight:400;color:#7a6e5f}</style>
<h1>${codes.join(", ").toUpperCase()}${writeKey ? ` → ${writeKey}` : ""}</h1>
<table><tr><th></th><th>20 px</th><th>24 px</th><th>48 px</th><th>200 px</th></tr>${rows.join("")}</table>`,
  );
  console.error(`Preview: ${preview}`);
}

if (writeKey) {
  let next;
  if (entryRe(writeKey).test(table)) {
    next = table.replace(entryRe(writeKey), (_, a, __, c) => `${a}${path}${c}`);
  } else {
    // A new key goes at the end of its table: a zone id to ZONE_OUTLINES, an ISO code to COUNTRY_OUTLINES.
    const name = /^[A-Z]{2}$/.test(writeKey) ? "COUNTRY_OUTLINES" : "ZONE_OUTLINES";
    const at = table.indexOf("\n};", table.indexOf(`export const ${name}`));
    const key = /^[a-z]+$|^[A-Z]{2}$/.test(writeKey) ? writeKey : `"${writeKey}"`;
    next = `${table.slice(0, at)}\n  ${key}:\n    "${path}",${table.slice(at)}`;
  }
  writeFileSync(OUTLINES, next);
  console.error(`Written: ${writeKey} in src/components/explore/outlines.ts`);
}
