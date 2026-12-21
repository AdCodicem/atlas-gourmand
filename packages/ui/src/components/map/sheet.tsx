import { useId, useMemo, type CSSProperties, type ReactNode } from "react";
import styles from "./sheet.module.css";
import { type WorldCountry } from "./geo";
import { useWorldMap } from "./mapData";
import { countriesInView, type Camera } from "./camera";
import type { CountrySubdivisions } from "./subdivisions";
import { cardinals, latAtY, lonAtX, project } from "./projection";
import { CrumpleFilter, type CrumpleSettings } from "../core/crumple";
import { hashStr, jitter, seededRandom } from "../../seed";
import { useUiTranslation } from "../../i18n/i18n";

/** The journal's nine inks, as a pin or a country can carry them. */
export type MapInk =
  "red" | "blue" | "green" | "purple" | "sepia" | "teal" | "rust" | "black" | "bordeaux";

export const MAP_INKS: readonly MapInk[] = [
  "red",
  "blue",
  "green",
  "purple",
  "sepia",
  "teal",
  "rust",
  "black",
  "bordeaux",
];

export const INK_CLASS: Record<MapInk, string> = {
  red: styles.red,
  blue: styles.blue,
  green: styles.green,
  purple: styles.purple,
  sepia: styles.sepia,
  teal: styles.teal,
  rust: styles.rust,
  black: styles.black,
  bordeaux: styles.bordeaux,
};

export const sheetStyles = styles;

// The camera is pure (`camera.ts`): what a vignette frames is worked out where nothing is drawn.
export { cameraOf, countriesInView, fitBox, type Camera } from "./camera";

/**
 * Inks fit to tint a country: all nine, minus charcoal. It is the only one
 * that breaks the 52% lightness rule (readme); as a line or a pin head it holds
 * up, but spread over a whole country it turns into a flat gray and crushes
 * everything laid on top of it.
 */
const COUNTRY_INKS = MAP_INKS.filter((i) => i !== "black");

/**
 * A country's ink, drawn from its ISO code: two neighboring countries don't get
 * the same tint, and a given country keeps its color from one session to the
 * next as from one screen to the next. It says nothing about its recipes — the
 * pin, for its part, carries its own recipe's ink.
 */
export function countryInk(cc: string): MapInk {
  return COUNTRY_INKS[hashStr(cc) % COUNTRY_INKS.length];
}

/** Tilt of a pushpin planted by hand: always the same for a given place. */
export function pinAngle(seed: string): number {
  return jitter(`${seed}pin`, 8);
}

/* ===== Graticule ========================================================= */

/** Possible graticule steps, in degrees — from widest to finest. */
const STEPS = [30, 20, 10, 5, 2, 1] as const;

const label = (v: number, pos: string, neg: string) =>
  v === 0 ? "0°" : `${Math.abs(v)}°${v < 0 ? neg : pos}`;

/** Samples of a line — enough for its bend to read smooth at any zoom, a reach a few times
 *  taller than the frame included. */
const SAMPLES = 24;

/** How far past the sheet's edges the lines run, as a share of the frame. */
const EDGE = 0.01;

/**
 * The longitudes an x-range of world space covers between two latitudes. The
 * longitude an x stands for depends on the latitude it is read at — meridians
 * converge toward the poles —, so each edge is read where it reaches farthest:
 * the side facing the central meridian at the latitude nearest the equator,
 * the side away from it at the one nearest the pole.
 */
function lonSpan(wx0: number, wx1: number, south: number, north: number) {
  const lats = [north, south, Math.min(north, Math.max(south, 0))];
  return {
    west: Math.max(-180, Math.min(...lats.map((lat) => lonAtX(wx0, lat)))),
    east: Math.min(180, Math.max(...lats.map((lat) => lonAtX(wx1, lat)))),
  };
}

/**
 * Meridians and parallels of the current framing. Natural Earth's lines are
 * curved: each one is sampled, not drawn in a single stroke. The step tightens
 * with the zoom — every 30° for the whole world, every degree on a region — so
 * that there is always enough to get your bearings, never enough to clutter.
 * `minRatio` reaches above and below the frame (see `MapCanvas`): the step
 * stays the frame's, the lines run on to cover what a taller sheet shows.
 */
function graticule(camera: Camera, minRatio?: number) {
  const [vx, vy, vw, vh] = camera.viewBox;
  const wx0 = (vx - camera.tx) / camera.scale;
  const wx1 = (vx + vw - camera.tx) / camera.scale;
  const latAt = (y: number) => latAtY((y - camera.ty) / camera.scale);
  const north = Math.min(89, latAt(vy));
  const south = Math.max(-89, latAt(vy + vh));
  const frame = lonSpan(wx0, wx1, south, north);
  const span = Math.max(frame.east - frame.west, north - south);
  const step = STEPS.find((s) => s <= span / 5) ?? 1;

  // A sheet fitted by its width shows as much more above the frame as below it. The lines run
  // a hair past every edge, so that rounding never stops one short of it.
  const reach = (minRatio ? Math.max(0, (vw / minRatio - vh) / 2) : 0) + vh * EDGE;
  const top = Math.min(89, latAt(vy - reach));
  const bottom = Math.max(-89, latAt(vy + vh + reach));
  const past = (wx1 - wx0) * EDGE;
  const { west, east } = lonSpan(wx0 - past, wx1 + past, bottom, top);

  const meridians: Array<{ lon: number; d: string }> = [];
  for (let lon = Math.ceil(west / step) * step; lon <= east; lon += step) {
    const pts: string[] = [];
    for (let i = 0; i <= SAMPLES; i++) {
      const lat = bottom + ((top - bottom) * i) / SAMPLES;
      pts.push(
        project(lon, lat)
          .map((v) => v.toFixed(1))
          .join(" "),
      );
    }
    meridians.push({ lon, d: "M" + pts.join("L") });
  }

  const parallels: Array<{ lat: number; d: string }> = [];
  for (let lat = Math.ceil(bottom / step) * step; lat <= top; lat += step) {
    const pts: string[] = [];
    for (let i = 0; i <= SAMPLES; i++) {
      const lon = west + ((east - west) * i) / SAMPLES;
      pts.push(
        project(lon, lat)
          .map((v) => v.toFixed(1))
          .join(" "),
      );
    }
    parallels.push({ lat, d: "M" + pts.join("L") });
  }

  return { meridians, parallels, north };
}

/* ===== Areas ============================================================== */

/**
 * A loosely drawn area — where a herb grows wild, where a utensil is in daily
 * use. It is a range, not a list of countries: it spills over borders and onto
 * the sea, and its edge is a wash, never a line.
 */
export interface MapArea {
  /** English key, never displayed */
  id: string;
  /** What the area means, in French — the legend's line (« Origine : Mexique, Caraïbes ») */
  label: string;
  /** Wash ink — default: by position, green then teal, rust, purple */
  ink?: MapInk;
  /** Outline in degrees, `[lon, lat]`, 8 to 16 points drawn loosely around the range — never across the antimeridian */
  points: ReadonlyArray<readonly [number, number]>;
  /**
   * A deeper wash — a recipe's terroir, laid over a country tinted in the same ink, where the
   * range's light wash would vanish
   */
  deep?: boolean;
}

/** Default wash inks, by an area's position in the list. */
export const AREA_INKS: readonly MapInk[] = ["green", "teal", "rust", "purple"];

/**
 * A closed, cornerless outline through the projected points (Catmull-Rom as
 * cubic Béziers): a range is drawn by hand, a polygon would read as a border.
 */
export function areaPath(points: MapArea["points"]): string {
  const p = points.map(([lon, lat]) => project(lon, lat));
  const n = p.length;
  if (n < 3) return "";
  const f = (v: number) => v.toFixed(2);
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [p[(i - 1 + n) % n], p[i], p[(i + 1) % n], p[(i + 2) % n]];
    d +=
      `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ` +
      `${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + "Z";
}

/**
 * The geography itself: the countries, then the graticule on top — under the
 * landmasses it would only show on the sea, and the map would lose its
 * bearings as soon as you enter a continent. Areas, when there are any, are
 * washed over everything: the borders and the graticule read faintly through
 * them, the way watercolor lies over a printed map. Decorative in the
 * accessibility sense: everything keyboard-navigable is HTML laid on top.
 */
export function MapCanvas({
  camera,
  visited,
  focus,
  tint,
  degrees,
  areas,
  still,
  framed,
  minRatio,
  outlines,
  borders,
  onCountry,
}: {
  camera: Camera;
  /**
   * Inner boundaries to draw, by the ISO2 code of the country they divide — its regions' and its
   * departments' (`@atlas-gourmand/ui/subdivisions`, or the few a page carries): laid over the
   * countries, under the graticule, clipped to the country's own outline so that a line never runs
   * out past the world map's coast. A department's line is finer than a region's, a region's than
   * a border between countries.
   */
  borders?: Readonly<Record<string, CountrySubdivisions>>;
  /** Washed areas, laid over the countries and the graticule */
  areas?: readonly MapArea[];
  /** ISO2 codes of the countries that carry at least one recipe */
  visited?: ReadonlySet<string>;
  /** ISO2 code of the country at the center of the view */
  focus?: string;
  /** Ink forced on every visited country — otherwise each keeps its own */
  tint?: MapInk;
  /** Size of the graduations in `viewBox` units — when omitted, they aren't written */
  degrees?: number;
  /** Without it, countries don't react to clicks */
  onCountry?: (code: string) => void;
  /**
   * A frame that never moves — a vignette, a range: only the countries it can show are drawn
   * (`countriesInView`), a page carrying a handful of outlines rather than the world's, and a
   * new frame is cut to rather than slid to, which would bring countries it doesn't draw across
   * the sheet. Never on a map whose camera travels.
   */
  still?: boolean;
  /**
   * A still frame whose height is the frame's too — a sheet drawn at its own aspect (`RangeMap`):
   * its countries are culled up and down as well as across
   */
  framed?: boolean;
  /**
   * The narrowest the sheet may be drawn, width / height, when its host lets it grow taller than
   * the camera's `viewBox` — a `Waypoint` stretched beside its reading: the SVG, fitted by its
   * width, then shows more above and below the frame, and the graticule reaches that far. The
   * host caps the sheet's height to match. Default: the `viewBox`'s own aspect.
   */
  minRatio?: number;
  /** The countries to draw, by ISO2 code — the registry's (`@atlas-gourmand/ui/world-map`) when absent */
  outlines?: Readonly<Record<string, WorldCountry>>;
}) {
  const { viewBox, scale, tx, ty } = camera;
  // The graduations write the reading language's letters: 30°O in French, 30°W in English.
  const { locale } = useUiTranslation();
  const card = useMemo(() => cardinals(locale), [locale]);
  // The registry's outlines when the frame was handed none: empty on a server render, fetched
  // once hydrated when the app gave their address (ADR 0017).
  const registered = useWorldMap(!outlines);
  const world = outlines ?? registered;
  const countries = still ? countriesInView(camera, world, { framed }) : Object.entries(world);
  const grid = useMemo(() => graticule(camera, minRatio), [camera, minRatio]);
  const toVB = (pt: readonly [number, number]) => [pt[0] * scale + tx, pt[1] * scale + ty];
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const blurId = `ar${uid}`;
  const inner = Object.entries(borders ?? {}).flatMap(([code, subs]) => {
    const cc = code.toLowerCase();
    const c = world[cc];
    return c ? [{ cc, c, subs }] : [];
  });
  const washes = useMemo(
    () => (areas ?? []).map((a, i) => ({ ...a, d: areaPath(a.points), i })),
    [areas],
  );
  // The wash is blurred in world units (the group is scaled by the camera):
  // dividing by the scale keeps the same soft edge on the sheet at any zoom —
  // never softer than an eighth of the smallest area, which a terroir seen
  // from its country's rung would otherwise melt away into the paper.
  const smallest = useMemo(
    () =>
      Math.min(
        ...washes.map(({ points }) => {
          const p = points.map(([lon, lat]) => project(lon, lat));
          const xs = p.map((q) => q[0]);
          const ys = p.map((q) => q[1]);
          return Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
        }),
      ),
    [washes],
  );
  const blur = Math.min((viewBox[2] * 0.009) / scale, smallest / 8);

  return (
    <svg className={styles.map} viewBox={viewBox.join(" ")} aria-hidden="true">
      <g
        className={still ? `${styles.cam} ${styles.still}` : styles.cam}
        style={{
          transform: `translate(${tx.toFixed(3)}px, ${ty.toFixed(3)}px) scale(${scale.toFixed(4)})`,
        }}
      >
        {countries.map(([cc, c]) => (
          <path
            key={cc}
            className={[styles.country, visited?.has(cc) && INK_CLASS[tint ?? countryInk(cc)]]
              .filter(Boolean)
              .join(" ")}
            data-visited={visited?.has(cc) || undefined}
            data-focus={cc === focus || undefined}
            data-live={onCountry ? "" : undefined}
            transform={`translate(${c.x} ${c.y}) scale(${c.k})`}
            d={c.d}
            vectorEffect="non-scaling-stroke"
            onClick={onCountry && visited?.has(cc) ? () => onCountry(cc) : undefined}
          />
        ))}
        {inner.map(({ cc, c, subs }) => (
          <g key={`b${cc}`}>
            <clipPath id={`bd${uid}${cc}`}>
              <path transform={`translate(${c.x} ${c.y}) scale(${c.k})`} d={c.d} />
            </clipPath>
            <g clipPath={`url(#bd${uid}${cc})`}>
              {[...subs.l]
                .map((rung, i) => ({ rung, i }))
                .reverse()
                .map(({ rung, i }) =>
                  rung.length ? (
                    <path
                      key={i}
                      className={i === 0 ? styles.border1 : styles.border2}
                      transform={`translate(${subs.x} ${subs.y}) scale(${subs.k})`}
                      d={rung.join("")}
                      vectorEffect="non-scaling-stroke"
                    />
                  ) : null,
                )}
            </g>
          </g>
        ))}
        <path
          className={styles.graticule}
          d={[...grid.meridians, ...grid.parallels].map((l) => l.d).join("")}
          vectorEffect="non-scaling-stroke"
        />
        {washes.length > 0 && (
          <>
            <defs>
              <filter id={blurId} x="-25%" y="-25%" width="150%" height="150%">
                <feGaussianBlur stdDeviation={blur.toFixed(3)} />
              </filter>
            </defs>
            <g className={styles.areas} filter={`url(#${blurId})`}>
              {washes.map((a) => (
                <path
                  key={a.id}
                  className={[
                    styles.area,
                    a.deep && styles.deep,
                    INK_CLASS[a.ink ?? AREA_INKS[a.i % AREA_INKS.length]],
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  d={a.d}
                />
              ))}
            </g>
          </>
        )}
      </g>

      {/* The graduations read along the edges of the sheet — meridians along
          the top, parallels on the right — and sit outside the camera group,
          or they would slide along with the map. */}
      {degrees !== undefined && (
        <g className={styles.degrees} style={{ fontSize: `${degrees}px` }}>
          {grid.meridians.map(({ lon }) => {
            const [x] = toVB(project(lon, grid.north));
            if (x < viewBox[0] + degrees * 1.6 || x > viewBox[0] + viewBox[2] - degrees * 1.6) {
              return null;
            }
            return (
              <text key={`m${lon}`} x={x} y={viewBox[1] + degrees * 1.5} textAnchor="middle">
                {label(lon, card.east, card.west)}
              </text>
            );
          })}
          {grid.parallels.map(({ lat }) => {
            const [, y] = toVB(project(0, lat));
            if (y < viewBox[1] + degrees * 2.4 || y > viewBox[1] + viewBox[3] - degrees)
              return null;
            return (
              /* Parallels read along the RIGHT edge: the bottom-left corner
                 belongs to the compass rose. */
              <text
                key={`p${lat}`}
                x={viewBox[0] + viewBox[2] - degrees * 0.5}
                y={y + degrees * 0.35}
                textAnchor="end"
              >
                {label(lat, card.north, card.south)}
              </text>
            );
          })}
        </g>
      )}
    </svg>
  );
}

/**
 * The pushpin, planted in the paper. It is anchored by its point: the small
 * shadow circle at the bottom marks the place to the exact point, the head
 * reads above it without covering it, and the tilt rotates around the point —
 * it's the hand that pushed it in crooked, the place hasn't moved.
 *
 * `clip` replaces the head with a memo clip: something to hold a photo.
 * Photoreal material of an object laid in the journal — it falls under the
 * pasted-objects rule just like the fasteners of `Polaroid`, `StoryCard` and
 * `Photo` (readme, VISUAL FOUNDATIONS).
 */
export function PinMark({
  ink,
  angle = 0,
  clip,
  className,
}: {
  ink?: MapInk;
  /** Hanging angle in degrees, around the point */
  angle?: number;
  /** Memo clip instead of the round head */
  clip?: boolean;
  className?: string;
}) {
  /* useId() punctuates its identifier, which is unreadable inside a url():
     only the alphanumerics are kept. */
  const uid = `pn${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <span
      className={[styles.mark, ink && INK_CLASS[ink], className].filter(Boolean).join(" ")}
      aria-hidden="true"
    >
      <svg viewBox="0 0 18 24" focusable="false">
        <defs>
          {clip ? (
            <linearGradient id={uid} x1="0.1" y1="0" x2="0.85" y2="1">
              <stop offset="0" style={{ stopColor: "var(--pin-metal-hi)" }} />
              <stop offset="0.45" style={{ stopColor: "var(--pin-metal-mid)" }} />
              <stop offset="1" style={{ stopColor: "var(--pin-metal-lo)" }} />
            </linearGradient>
          ) : (
            <radialGradient id={uid} cx="0.36" cy="0.28" r="0.8">
              <stop offset="0" style={{ stopColor: "var(--pin-hi)" }} />
              <stop offset="0.55" style={{ stopColor: "var(--pin-mid)" }} />
              <stop offset="1" style={{ stopColor: "var(--pin-lo)" }} />
            </radialGradient>
          )}
        </defs>
        {/* The contact shadow stays pressed flat on the paper: it doesn't rotate. */}
        <ellipse className={styles.contact} cx="9" cy="23.3" rx="3" ry="1.05" />
        <g transform={`rotate(${angle} 9 23.3)`}>
          <path
            className={styles.needle}
            d={clip ? "M8.2 13.6 9 23.3 9.8 13.6Z" : "M8.2 12.2 9 23.3 9.8 12.2Z"}
          />
          {clip ? (
            /* The clip overhangs the pin's box: it is a jaw, and it has to be
               wide enough to grip the photo. */
            <>
              <rect x="-2.4" y="6.2" width="22.8" height="8" rx="1.6" fill={`url(#${uid})`} />
              <path className={styles.slit} d="M-0.4 8.5H18.4" />
              <path className={styles.gleam} d="M-0.8 11.6H8.4" />
              <rect
                className={styles.rim}
                x="-2.4"
                y="6.2"
                width="22.8"
                height="8"
                rx="1.6"
                fill="none"
              />
            </>
          ) : (
            <>
              <circle cx="9" cy="7.3" r="6" fill={`url(#${uid})`} />
              <circle className={styles.rim} cx="9" cy="7.3" r="5.75" fill="none" />
              <ellipse
                className={styles.gloss}
                cx="6.7"
                cy="5"
                rx="2.1"
                ry="1.25"
                transform="rotate(-33 6.7 5)"
              />
            </>
          )}
        </g>
      </svg>
    </span>
  );
}

/**
 * The compass rose, in a corner of the sheet. It doesn't follow the zoom: a
 * rose is printed on the paper, it doesn't grow when you bring the map closer
 * to your eyes. Fine line, four cardinal points and four intercardinal ones,
 * only north named — enough to get oriented, not enough to decorate.
 */
export function CompassRose({ className }: { className?: string }) {
  const { locale } = useUiTranslation();
  return (
    <span className={[styles.rose, className].filter(Boolean).join(" ")} aria-hidden="true">
      {/* The frame hugs the drawing — from the N to the tips — so that the
          corner of the sheet really is the corner of the rose: an empty margin
          in the `viewBox` would make it float away from the edge. */}
      <svg viewBox="8 3 48 57" focusable="false">
        <circle className={styles.roseRing} cx="32" cy="36" r="21.5" />
        <circle className={styles.roseRing} cx="32" cy="36" r="16.5" />
        {[45, 135, 225, 315].map((a) => (
          <g key={a} transform={`rotate(${a} 32 36)`}>
            <path className={styles.roseLight} d="M32 21.5 33.4 34.6 32 36Z" />
            <path className={styles.roseDark} d="M32 21.5 30.6 34.6 32 36Z" />
          </g>
        ))}
        {[0, 90, 180, 270].map((a) => (
          <g key={a} transform={`rotate(${a} 32 36)`}>
            <path className={styles.roseLight} d="M32 13 34 34 32 36Z" />
            <path className={styles.roseDark} d="M32 13 30 34 32 36Z" />
          </g>
        ))}
        <circle className={styles.roseHub} cx="32" cy="36" r="1.7" />
        <text className={styles.roseN} x="32" y="10.6" textAnchor="middle">
          {cardinals(locale).north}
        </text>
      </svg>
    </span>
  );
}

/* ===== Paper wear ======================================================== */

/** Paper wear — `true` means "light". */
export type MapWear = boolean | "light" | "heavy";

/**
 * The map's folds. Their position derives from the seed: a given map always
 * folds in the same place, never any randomness at render time.
 */
export function foldVars(seed: string): CSSProperties {
  const rng = seededRandom(hashStr(seed));
  return {
    "--fold-1": `${24 + rng() * 2.2}%`,
    "--fold-2": `${49 + rng() * 2.2}%`,
    "--fold-3": `${74 + rng() * 2.2}%`,
    "--fold-h": `${48 + rng() * 3}%`,
  } as CSSProperties;
}

/**
 * Crumple — a single slider: relief amplitude, shadow depth. The relief is
 * `StoryCard`'s (`core/crumple.tsx`): a map folded and refolded doesn't only
 * keep its eight straight folds, it crumples between them.
 */
const CRUMPLE: Record<"light" | "heavy", CrumpleSettings> = {
  light: { freq: "0.019 0.024", octaves: 4, relief: 1.5, depth: 0.3 },
  heavy: { freq: "0.014 0.018", octaves: 5, relief: 2.6, depth: 0.46 },
};

export function Wear({ level, seed = "" }: { level: MapWear; seed?: string }): ReactNode {
  const fid = `wr${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  if (!level) return null;
  const heavy = level === "heavy";
  const crumple = CRUMPLE[heavy ? "heavy" : "light"];
  return (
    <>
      <span className={styles.crumple} style={{ filter: `url(#${fid})` }} aria-hidden="true" />
      <span
        className={[styles.wear, heavy && styles.heavy].filter(Boolean).join(" ")}
        aria-hidden="true"
      />
      <svg className={styles.defs} aria-hidden="true" focusable="false">
        <CrumpleFilter id={fid} seed={hashStr(seed)} {...crumple} />
      </svg>
    </>
  );
}
