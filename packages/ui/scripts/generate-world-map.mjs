// Génère src/components/map/world-map.generated.ts — les silhouettes de pays
// de la mappemonde d'AtlasMap.
//
// Usage :
//   node scripts/generate-world-map.mjs <countries-50m.json> <ne_50m_admin_0_countries.geojson>
//
// Deux sources ouvertes, toutes deux dérivées de Natural Earth 1:50m
// (naturalearthdata.com, domaine public) :
//   • world-atlas (https://github.com/topojson/world-atlas) pour la géométrie,
//     en TopoJSON — c'est-à-dire en *arcs partagés* : la frontière entre le
//     Viêt Nam et le Laos n'est qu'une seule polyligne, référencée par les deux
//     pays. C'est sa raison d'être ici : simplifier chaque pays séparément,
//     comme le ferait du GeoJSON, désaligne les frontières communes et laisse
//     passer la couleur de la mer entre deux voisins dès qu'on zoome.
//   • Natural Earth en GeoJSON pour les attributs que world-atlas ne porte
//     pas : nom français, continent, code ISO 2, point d'ancrage du label.
// Jointure sur le code ISO 3166-1 numérique.
//
// Chaque pays est découpé à l'antiméridien, projeté (Natural Earth I),
// simplifié, débarrassé de ses îlots négligeables, puis quantifié dans SA
// propre grille entière : les déplacements y tiennent en deux ou trois
// chiffres, et la précision reste proportionnelle au pays — un micro-État garde
// autant de détail au zoom qu'un continent. Le tracé est replacé dans le monde
// par le `translate(x y) scale(k)` émis avec lui.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const [topoPath, nePath] = process.argv.slice(2);
if (!topoPath || !nePath) {
  console.error(
    "Usage : node scripts/generate-world-map.mjs <countries-50m.json> <ne_50m_admin_0_countries.geojson>",
  );
  process.exit(1);
}

/* ── Projection — miroir exact de src/components/map/projection.ts ──────────
   Toute modification ici doit y être répercutée : projection.test.ts vérifie
   que les épingles, projetées au runtime, tombent bien dans les cadres émis
   ici. */
const WORLD_W = 1000;
/** Tolérance de simplification, en fraction de la diagonale du pays. */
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

/* ── Géométrie ─────────────────────────────────────────────────────────── */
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
 * Découpe à l'antiméridien un anneau qui l'enjambe.
 *
 * Natural Earth coupe la plupart des pays à ±180°, mais pas tous : la Russie
 * n'a qu'un seul anneau, qui repart de −180 pour la Tchoukotka, et les Fidji de
 * même. Projeté tel quel, il traverse toute la carte en un long triangle
 * parasite dont l'aire écrase celle des vraies terres — l'écarter, comme on le
 * faisait, effaçait la Russie entière de la mappemonde.
 *
 * On suit donc le fil : à chaque saut de plus de 180° on ajoute ±360, ce qui
 * rend la longitude continue quitte à sortir de la carte, puis on redécoupe en
 * fenêtres de 360° ramenées dans [−180, 180]. La Tchoukotka réapparaît au bord
 * gauche, comme dans un atlas.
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

/** Sutherland–Hodgman contre un méridien : `dir` +1 garde l'est, −1 l'ouest. */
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
 * Douglas-Peucker itératif — les côtes canadiennes débordent la pile en
 * récursif. Les deux extrémités sont toujours conservées : sur un arc TopoJSON
 * ce sont les jonctions, les points par lesquels les pays voisins se tiennent.
 * Renvoie le masque des points gardés (`null` = tout garder) : la mesure se
 * fait sur l'arc projeté, la coupe s'applique à l'arc en degrés.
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

/* Arcs déquantifiés, gardés en degrés : c'est là, et pas dans le plan projeté,
   que l'antiméridien se découpe. La copie projetée ne sert qu'à mesurer — la
   tolérance de simplification est en pixels du monde. */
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

/** Assemble un anneau à partir d'indices d'arcs (négatif = arc à rebours). */
function ring(indices, source) {
  const pts = [];
  for (const i of indices) {
    const arc = i < 0 ? source[~i].slice().reverse() : source[i];
    // Le dernier point d'un arc est le premier du suivant : on ne le pose
    // qu'une fois, sinon la simplification voit des doublons.
    for (let j = pts.length ? 1 : 0; j < arc.length; j++) pts.push(arc[j]);
  }
  return pts;
}

/** Les anneaux d'un polygone, découpés à l'antiméridien puis projetés. */
function worldRings(indices, source) {
  return unwrap(ring(indices, source)).map((r) => r.map(([lon, lat]) => project(lon, lat)));
}

const polysOf = (g) => (g.type === "Polygon" ? [g.arcs] : g.type === "MultiPolygon" ? g.arcs : []);

/* ── Attributs Natural Earth, joints sur l'ISO numérique ───────────────── */
const CONTINENTS = {
  Africa: "africa",
  Asia: "asia",
  Europe: "europe",
  Oceania: "oceania",
  "North America": "americas",
  "South America": "americas",
};
// L'ISO numérique ne suffit pas à lui seul : plusieurs entités le partagent
// (les îles Ashmore portent celui de l'Australie, et écraseraient le continent
// entier). Le nom anglais, identique des deux côtés puisque les deux jeux
// dérivent de Natural Earth, tranche en premier.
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

/* ── Passe 1 : tolérance de chaque pays, puis de chaque arc ────────────── */
const selected = [];
for (const g of topo.objects.countries.geometries) {
  const p = byName.get(g.properties?.name) ?? byIso.get(String(Number(g.id)));
  const continent = p && CONTINENTS[p.CONTINENT];
  if (!continent) continue; // Antarctique, « Seven seas », pays non joints
  const polys = polysOf(g);
  if (!polys.length) continue;

  // La tolérance se règle sur la plus grande terre — celle qui a la plus
  // grande *aire*, pas la plus grande emprise : une fois la Russie découpée à
  // l'antiméridien, c'est le bloc eurasien qui doit la fixer, pas le morceau de
  // Tchoukotka resté large à l'autre bout de la carte.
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
// Chaque arc n'est simplifié qu'une fois, à la tolérance du plus petit pays qui
// s'appuie dessus : les deux voisins reçoivent donc exactement la même ligne.
const thin = arcsLL.map((a, i) => {
  if (arcTol[i] === Infinity) return a;
  const keep = simplifyMask(arcsXY[i], arcTol[i]);
  return keep ? a.filter((_, j) => keep[j]) : a;
});

/* ── Passe 2 : émission ────────────────────────────────────────────────── */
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
  // Un îlot compte s'il pèse dans son pays (1 ‰ de la plus grande terre) ou
  // s'il se voit à l'échelle du monde. Sans ça les archipels perdent leur
  // forme — l'Indonésie et les Philippines ne sont que des îlots.
  rings = rings.filter((_, i) => areas[i] >= Math.max(biggest * 0.001, 0.005));
  if (!rings.length) {
    dropped.push(p.NAME);
    continue;
  }

  let full = [Infinity, Infinity, -Infinity, -Infinity];
  for (const r of rings) full = bboxOf(r, full);

  // Cadre de caméra : les territoires lointains (Alaska, Guyane, Tchoukotka)
  // ne doivent pas faire reculer la vue jusqu'au milieu de l'océan. On ne
  // retient que les terres proches du point d'ancrage de Natural Earth.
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

  // Grille locale entière : nombres entiers, déplacements relatifs, le signe
  // « - » servant lui-même de séparateur — d'où l'absence de virgules. Son pas
  // vaut le tiers de la tolérance de simplification : l'arrondi ne mange jamais
  // le détail qu'elle a laissé, et il ne paie pas non plus pour une précision
  // qu'elle a déjà jetée. Un territoire lointain sort alors de la grille du
  // pays — ses coordonnées sont plus longues, mais elles sont une poignée.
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
    // `m` avale la première paire comme moveto, les suivantes comme linetos.
    d += "m" + nums.map((v, i) => (v < 0 || i === 0 ? "" : " ") + v).join("") + "z";
    // Après `z`, le point courant revient au début du sous-tracé.
    [cx, cy] = start;
  }

  const r3 = (n) => Math.round(n * 1000) / 1000;
  const iso = [p.ISO_A2_EH, p.ISO_A2].find((c) => /^[A-Z]{2}$/.test(c ?? ""));
  const code = iso ? iso.toLowerCase() : "x-" + p.NAME.toLowerCase().replace(/[^a-z]+/g, "-");
  // Plusieurs entités partagent un même code ISO 2 (l'Australie et ses
  // territoires de l'océan Indien) : le pays garde la clé, ses confettis non.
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
  `// Fichier généré par scripts/generate-world-map.mjs — ne pas éditer à la main.
// Frontières dérivées de Natural Earth 1:50m (naturalearthdata.com, domaine
// public) via world-atlas. Tracés projetés en Natural Earth I, simplifiés le
// long d'arcs partagés, puis quantifiés dans la grille entière propre à chaque
// pays — son pas vaut le tiers de la tolérance de simplification. Le transform
// translate(x y) scale(k) les replace dans le monde
// ${WORLD_W} × ${Math.round(WORLD_H * 100) / 100}.
import type { WorldCountry } from "./geo";

// prettier-ignore
export const WORLD_COUNTRIES: Record<string, WorldCountry> = {
${body}
};
`,
);
console.log(
  `${codes.length} pays écrits, ${dropped.length} ignorés${dropped.length ? ` (${dropped.join(", ")})` : ""} — monde ${WORLD_W} × ${Math.round(WORLD_H * 100) / 100}`,
);
