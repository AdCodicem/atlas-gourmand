import { useId, useMemo, type CSSProperties, type ReactNode } from "react";
import styles from "./sheet.module.css";
import { outlineSpans, worldMap, type WorldCountry } from "./geo";
import { cardinals, latAtY, lonAtX, project, type Box } from "./projection";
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

/**
 * Meridians and parallels of the current framing. Natural Earth's lines are
 * curved: each one is sampled, not drawn in a single stroke. The step tightens
 * with the zoom — every 30° for the whole world, every degree on a region — so
 * that there is always enough to get your bearings, never enough to clutter.
 */
function graticule(camera: Camera) {
  const [vx, vy, vw, vh] = camera.viewBox;
  const wx0 = (vx - camera.tx) / camera.scale;
  const wx1 = (vx + vw - camera.tx) / camera.scale;
  const north = Math.min(89, latAtY((vy - camera.ty) / camera.scale));
  const south = Math.max(-89, latAtY((vy + vh - camera.ty) / camera.scale));
  // The longitude an x covers depends on the latitude it is read at: we go by
  // the edge closest to the pole, where the meridians converge, otherwise the
  // window would be cut short on one side.
  const edge = Math.abs(north) > Math.abs(south) ? north : south;
  const west = Math.max(-180, lonAtX(wx0, edge));
  const east = Math.min(180, lonAtX(wx1, edge));

  const span = Math.max(east - west, north - south);
  const step = STEPS.find((s) => s <= span / 5) ?? 1;
  const N = 24;

  const meridians: Array<{ lon: number; d: string }> = [];
  for (let lon = Math.ceil(west / step) * step; lon <= east; lon += step) {
    const pts: string[] = [];
    for (let i = 0; i <= N; i++) {
      const lat = south + ((north - south) * i) / N;
      pts.push(
        project(lon, lat)
          .map((v) => v.toFixed(1))
          .join(" "),
      );
    }
    meridians.push({ lon, d: "M" + pts.join("L") });
  }

  const parallels: Array<{ lat: number; d: string }> = [];
  for (let lat = Math.ceil(south / step) * step; lat <= north; lat += step) {
    const pts: string[] = [];
    for (let i = 0; i <= N; i++) {
      const lon = west + ((east - west) * i) / N;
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

/** Widens a frame to the display aspect ratio, never cropping it. */
export function fitBox(b: Box, ratio: number): Box {
  const [x, y, w, h] = b;
  if (w / h > ratio) {
    const nh = w / ratio;
    return [x, y - (nh - h) / 2, w, nh];
  }
  const nw = h * ratio;
  return [x - (nw - w) / 2, y, nw, h];
}

export interface Camera {
  /** Fixed frame of the `viewBox` — the whole world, at the sheet's aspect ratio */
  viewBox: Box;
  scale: number;
  tx: number;
  ty: number;
  /** World space → percentages of the sheet */
  toSheet(pt: readonly [number, number]): [number, number];
}

/** The translation that brings `frame` to the center of `viewBox`. */
export function cameraOf(viewBox: Box, frame: Box): Camera {
  const scale = viewBox[2] / frame[2];
  const tx = viewBox[0] + viewBox[2] / 2 - scale * (frame[0] + frame[2] / 2);
  const ty = viewBox[1] + viewBox[3] / 2 - scale * (frame[1] + frame[3] / 2);
  return {
    viewBox,
    scale,
    tx,
    ty,
    toSheet: ([x, y]) => [
      ((x * scale + tx - viewBox[0]) / viewBox[2]) * 100,
      ((y * scale + ty - viewBox[1]) / viewBox[3]) * 100,
    ],
  };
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
 * What a still frame may show beyond its width, as a share of it, on either side: the strokes
 * (1.4 px at most, laid on the outline's edge) and the sliver a sheet's border leaves when the
 * `viewBox` is fitted by its height (`ratio` − 1 px) — a few pixels, which a tenth of the frame
 * still covers on a sheet 30 px wide.
 */
const STILL_MARGIN = 0.1;

/**
 * The countries a still frame can show, each one whole. A sheet always shows its frame's width
 * — never more, but for the margin above —, while its height is the host's: a `Waypoint` in a row
 * stretches as tall as its reading (half as tall again on the recipe pages), and the map then
 * shows more above and below. So the countries are culled across, never up and down: a country
 * is drawn as soon as one of its rings reaches the frame's width — Australia under Hanoi's
 * vignette, France for a far-flung territory —, and dropping the others changes no pixel.
 */
export function countriesInView(camera: Camera): Array<[string, WorldCountry]> {
  const { viewBox, scale, tx } = camera;
  const x0 = (viewBox[0] - tx) / scale;
  const x1 = (viewBox[0] + viewBox[2] - tx) / scale;
  const left = x0 - (x1 - x0) * STILL_MARGIN;
  const right = x1 + (x1 - x0) * STILL_MARGIN;
  return Object.entries(worldMap()).filter(([, c]) => {
    const s = outlineSpans(c);
    for (let i = 0; i < s.length; i += 2) if (s[i] <= right && s[i + 1] >= left) return true;
    return false;
  });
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
  onCountry,
}: {
  camera: Camera;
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
}) {
  const { viewBox, scale, tx, ty } = camera;
  // The graduations write the reading language's letters: 30°O in French, 30°W in English.
  const { locale } = useUiTranslation();
  const card = useMemo(() => cardinals(locale), [locale]);
  const countries = still ? countriesInView(camera) : Object.entries(worldMap());
  const grid = useMemo(() => graticule(camera), [camera]);
  const toVB = (pt: readonly [number, number]) => [pt[0] * scale + tx, pt[1] * scale + ty];
  const blurId = `ar${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const washes = useMemo(
    () => (areas ?? []).map((a, i) => ({ ...a, d: areaPath(a.points), i })),
    [areas],
  );
  // The wash is blurred in world units (the group is scaled by the camera):
  // dividing by the scale keeps the same soft edge on the sheet at any zoom.
  const blur = (viewBox[2] * 0.009) / scale;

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
                  className={`${styles.area} ${INK_CLASS[a.ink ?? AREA_INKS[a.i % AREA_INKS.length]]}`}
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
