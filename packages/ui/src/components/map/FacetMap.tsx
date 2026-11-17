import { useMemo, type CSSProperties } from "react";
import styles from "./FacetMap.module.css";
import {
  cameraOf,
  fitBox,
  foldVars,
  MapCanvas,
  PinMark,
  pinAngle,
  sheetStyles,
  Wear,
  type MapInk,
  type MapWear,
} from "./sheet";
import { worldMap, hasWorldMap } from "./geo";
import { boxOfPoints, padBox, project, WORLD_VIEW, type Box } from "./projection";

/** A place the search keeps that is finer than a country — a region, with a pin. */
export interface FacetMapPin {
  /** English key */
  id: string;
  lat: number;
  lon: number;
  /** Pin head ink — default the sheet's own */
  ink?: MapInk;
}

/**
 * Where the search goes, under the « Pays et région » facet: a vignette of the map sheet with
 * the countries the selection keeps tinted, each in its own ink (`countryInk`), and a pin on
 * each region ticked. The camera eases onto what is kept — the whole world while nothing is.
 * It reads, it doesn't click: the boxes above are where you choose. Its accessible name says
 * what it shows.
 *
 * Without the opt-in `@atlas-gourmand/ui/world-map` import the outlines are missing, as on
 * every map of the design system, and the camera still frames the pins.
 * @startingPoint section="Map" subtitle="A map vignette of the countries and regions a search keeps" viewport="320x180"
 */
export interface FacetMapProps {
  /** ISO 3166-1 alpha-2 codes of the countries kept, any case */
  countries: readonly string[];
  /** The regions kept */
  pins?: readonly FacetMapPin[];
  /** What the vignette shows, in words — « Carte : Thaïlande, Isan » */
  label: string;
  /** Sheet aspect, width / height — default 2 */
  ratio?: number;
  /** Paper wear: true/"light" (default), "heavy", false */
  wear?: MapWear;
  /**
   * A stable id the paper grows from. Given, it is the only input of the folds and the crumple,
   * which then hold still while the selection changes; without it they derive from the codes of
   * the countries kept — the same in every language. Each pin leans by its own `id`.
   */
  seed?: string;
  className?: string;
  style?: CSSProperties;
}

/** Union of two frames. */
function union(a: Box | null, b: Box): Box {
  if (!a) return b;
  const x0 = Math.min(a[0], b[0]);
  const y0 = Math.min(a[1], b[1]);
  return [x0, y0, Math.max(a[0] + a[2], b[0] + b[2]) - x0, Math.max(a[1] + a[3], b[1] + b[3]) - y0];
}

export function FacetMap({
  countries,
  pins = [],
  label,
  ratio = 2,
  wear = true,
  seed,
  className,
  style,
}: FacetMapProps) {
  const codes = useMemo(() => countries.map((c) => c.toLowerCase()), [countries]);
  const paper = seed ?? (codes.join(" ") || "world");
  const camera = useMemo(() => {
    const world = hasWorldMap() ? worldMap() : {};
    let frame: Box | null = null;
    for (const cc of codes) if (world[cc]) frame = union(frame, world[cc].b);
    if (pins.length)
      frame = union(
        frame,
        boxOfPoints(
          pins.map((p) => project(p.lon, p.lat)),
          1,
        ),
      );
    // a tight frame on a small country shows a flat fill: never closer than a large country
    const target = frame
      ? padBox(
          boxOfPoints(
            [
              [frame[0], frame[1]],
              [frame[0] + frame[2], frame[1] + frame[3]],
            ],
            60,
          ),
          0.18,
        )
      : WORLD_VIEW;
    return cameraOf(fitBox(WORLD_VIEW, ratio), fitBox(target, ratio));
  }, [codes, pins, ratio]);
  const visited = useMemo(() => new Set(codes), [codes]);

  return (
    <div
      role="img"
      aria-label={label}
      className={[sheetStyles.sheet, styles.sheet, className].filter(Boolean).join(" ")}
      style={{ aspectRatio: String(ratio), ...foldVars(paper), ...style }}
    >
      <MapCanvas camera={camera} visited={visited} />
      <Wear level={wear} seed={paper} />
      {pins.map((p) => {
        const [x, y] = camera.toSheet(project(p.lon, p.lat));
        return (
          <span key={p.id} className={styles.pin} style={{ left: `${x}%`, top: `${y}%` }}>
            <PinMark ink={p.ink} angle={pinAngle(p.id)} />
          </span>
        );
      })}
    </div>
  );
}
