// Génère src/components/stamps/country-maps.generated.ts à partir des tracés
// vectoriels de mapsicon (https://github.com/djaiss/mapsicon).
// Usage : node scripts/generate-country-maps.mjs <chemin-du-clone-mapsicon>
// Chaque carte est aplatie (courbes échantillonnées), débarrassée de ses îlots
// négligeables, simplifiée (Douglas-Peucker) puis normalisée dans un repère
// 100×100 (marge 4).
import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const src = process.argv[2];
if (!src || !existsSync(join(src, "all"))) {
  console.error("Chemin du clone mapsicon manquant ou invalide");
  process.exit(1);
}

/** Tokenise un attribut d en [commande, nombres…]. */
function parsePath(d) {
  const tokens = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? [];
  const contours = [];
  let pts = null;
  let cmd = "";
  let x = 0;
  let y = 0;
  let i = 0;
  const num = () => parseFloat(tokens[i++]);
  while (i < tokens.length) {
    const t = tokens[i];
    if (/[a-zA-Z]/.test(t)) {
      cmd = t;
      i++;
      if (cmd === "z" || cmd === "Z") {
        if (pts && pts.length > 2) contours.push(pts);
        pts = null;
        continue;
      }
    }
    switch (cmd) {
      case "M":
      case "m": {
        const nx = num();
        const ny = num();
        x =
          cmd === "m" && pts
            ? x + nx
            : cmd === "m" && contours.length
              ? x + nx
              : cmd === "m"
                ? nx
                : nx;
        y =
          cmd === "m" && pts
            ? y + ny
            : cmd === "m" && contours.length
              ? y + ny
              : cmd === "m"
                ? ny
                : ny;
        if (pts && pts.length > 2) contours.push(pts);
        pts = [[x, y]];
        cmd = cmd === "m" ? "l" : "L"; // répétitions implicites
        break;
      }
      case "L":
      case "l": {
        const nx = num();
        const ny = num();
        x = cmd === "l" ? x + nx : nx;
        y = cmd === "l" ? y + ny : ny;
        pts?.push([x, y]);
        break;
      }
      case "H":
      case "h": {
        const nx = num();
        x = cmd === "h" ? x + nx : nx;
        pts?.push([x, y]);
        break;
      }
      case "V":
      case "v": {
        const ny = num();
        y = cmd === "v" ? y + ny : ny;
        pts?.push([x, y]);
        break;
      }
      case "C":
      case "c": {
        const rel = cmd === "c";
        const x1 = rel ? x + num() : num();
        const y1 = rel ? y + num() : num();
        const x2 = rel ? x + num() : num();
        const y2 = rel ? y + num() : num();
        const x3 = rel ? x + num() : num();
        const y3 = rel ? y + num() : num();
        for (let k = 1; k <= 5; k++) {
          const t3 = k / 5;
          const u = 1 - t3;
          pts?.push([
            u * u * u * x + 3 * u * u * t3 * x1 + 3 * u * t3 * t3 * x2 + t3 * t3 * t3 * x3,
            u * u * u * y + 3 * u * u * t3 * y1 + 3 * u * t3 * t3 * y2 + t3 * t3 * t3 * y3,
          ]);
        }
        x = x3;
        y = y3;
        break;
      }
      default:
        i++; // commande inconnue : on saute le token
    }
  }
  if (pts && pts.length > 2) contours.push(pts);
  return contours;
}

/** Douglas-Peucker sur un contour fermé. */
function simplify(points, tol) {
  const sqTol = tol * tol;
  const sqSegDist = (p, a, b) => {
    let [px, py] = a;
    let dx = b[0] - px;
    let dy = b[1] - py;
    if (dx !== 0 || dy !== 0) {
      const t = ((p[0] - px) * dx + (p[1] - py) * dy) / (dx * dx + dy * dy);
      if (t > 1) {
        px = b[0];
        py = b[1];
      } else if (t > 0) {
        px += dx * t;
        py += dy * t;
      }
    }
    dx = p[0] - px;
    dy = p[1] - py;
    return dx * dx + dy * dy;
  };
  const keep = new Array(points.length).fill(false);
  keep[0] = keep[points.length - 1] = true;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [first, last] = stack.pop();
    let maxD = 0;
    let idx = -1;
    for (let k = first + 1; k < last; k++) {
      const d = sqSegDist(points[k], points[first], points[last]);
      if (d > maxD) {
        maxD = d;
        idx = k;
      }
    }
    if (maxD > sqTol && idx > 0) {
      keep[idx] = true;
      stack.push([first, idx], [idx, last]);
    }
  }
  return points.filter((_, k) => keep[k]);
}

const out = {};
const dirs = readdirSync(join(src, "all"), { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

for (const cc of dirs) {
  const file = join(src, "all", cc, "vector.svg");
  if (!existsSync(file)) continue;
  const svg = readFileSync(file, "utf8");
  const tf = svg.match(
    /translate\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\)\s*scale\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\)/,
  );
  const [tx, ty, sx, sy] = tf ? tf.slice(1).map(Number) : [0, 0, 1, 1];
  let contours = [];
  for (const m of svg.matchAll(/<path[^>]*\sd="([^"]+)"/g)) {
    contours.push(...parsePath(m[1]));
  }
  if (!contours.length) continue;
  // repère final (y vers le bas)
  contours = contours.map((c) => c.map(([px, py]) => [tx + sx * px, ty + sy * py]));
  // filtre des îlots négligeables (< 1,5 % de la surface du contour principal)
  const bbox = (c) => {
    let x0 = Infinity,
      y0 = Infinity,
      x1 = -Infinity,
      y1 = -Infinity;
    for (const [px, py] of c) {
      x0 = Math.min(x0, px);
      y0 = Math.min(y0, py);
      x1 = Math.max(x1, px);
      y1 = Math.max(y1, py);
    }
    return { x0, y0, x1, y1, area: (x1 - x0) * (y1 - y0) };
  };
  const mainArea = Math.max(...contours.map((c) => bbox(c).area));
  contours = contours.filter((c) => bbox(c).area >= mainArea * 0.015);
  // normalisation 100×100 (marge 4, centré)
  const all = contours.flat();
  const g = bbox(all);
  const scale = 92 / Math.max(g.x1 - g.x0, g.y1 - g.y0);
  const ox = (100 - (g.x1 - g.x0) * scale) / 2;
  const oy = (100 - (g.y1 - g.y0) * scale) / 2;
  contours = contours.map((c) =>
    c.map(([px, py]) => [ox + (px - g.x0) * scale, oy + (py - g.y0) * scale]),
  );
  // simplification puis sérialisation compacte
  const d = contours
    .map((c) => simplify(c, 0.75))
    .filter((c) => c.length > 3)
    .map(
      (c) =>
        "M" +
        c.map(([px, py]) => `${Math.round(px * 10) / 10} ${Math.round(py * 10) / 10}`).join("L") +
        "Z",
    )
    .join("");
  if (d.length > 10) out[cc] = d;
}

const header = `// Fichier généré par scripts/generate-country-maps.mjs — ne pas éditer à la main.
// Silhouettes de pays dérivées de mapsicon (https://github.com/djaiss/mapsicon),
// © djaiss — « Do what you want with them as long as you mention me in your project. »
// Tracés aplatis, simplifiés et normalisés dans un repère 100×100.
// prettier-ignore
export const COUNTRY_MAP_PATHS: Record<string, string> = {
`;
const body = Object.entries(out)
  .map(([cc, d]) => `  "${cc}": "${d}",`)
  .join("\n");
writeFileSync(
  join(
    dirname(fileURLToPath(import.meta.url)),
    "../src/components/stamps/country-maps.generated.ts",
  ),
  header + body + "\n};\n",
);
console.log(`${Object.keys(out).length} pays générés`);
