import type { CSSProperties } from "react";
import styles from "./RangeMap.module.css";
import {
  AREA_INKS,
  foldVars,
  INK_CLASS,
  MapCanvas,
  sheetStyles,
  Wear,
  type MapArea,
  type MapWear,
} from "./sheet";
import type { WorldCountry } from "./geo";
import { rangeCamera } from "./rangeFrame";

/** Framing: the whole world, or a window fitted around the areas. */
export type RangeMapFrame = "world" | "fit";

/**
 * Where something comes from and where it lives — a herb's wild range and the
 * lands that grow it, the country a utensil is used in every day.
 *
 * The map sheet of `AtlasMap` and `Waypoint`, washed with one or more areas
 * drawn in degrees: they spill over borders and onto the sea, their edge is a
 * blur, and the borders and the graticule read faintly through them. The legend
 * below names each area — the map itself is decorative.
 * @startingPoint section="Map" subtitle="Blurred areas on the map sheet: a range, not a list of countries" viewport="640x440"
 */
export interface RangeMapProps {
  /** The areas, drawn loosely in `[lon, lat]` — each one becomes a line of the legend */
  areas: MapArea[];
  /** "fit" (default): a window around the areas | "world": the journal's whole-world crop */
  frame?: RangeMapFrame;
  /** Sheet aspect, width / height — default 2 */
  ratio?: number;
  /** Writes the legend under the sheet (default true) */
  legend?: boolean;
  /** Paper wear: true/"light" (default), "heavy", false */
  wear?: MapWear;
  /**
   * A stable id the paper grows from — the sheet's key (an ingredient's ref, a utensil's id).
   * Given, it is the only input of the folds and the crumple, so the sheet is the same in every
   * language; without it they derive from the area labels, as before.
   */
  seed?: string;
  /**
   * The countries' outlines it draws, by ISO2 code — what `rangeMapOutlines` (from
   * `@atlas-gourmand/ui/world-map`) picks for these props: the countries its frame shows, carried
   * by the page; absent, the outlines the `world-map` entry registers
   */
  outlines?: Readonly<Record<string, WorldCountry>>;
  className?: string;
  style?: CSSProperties;
}

export function RangeMap({
  areas,
  frame = "fit",
  ratio = 2,
  legend = true,
  wear = true,
  seed,
  outlines,
  className,
  style,
}: RangeMapProps) {
  const camera = rangeCamera({ areas, frame, ratio });
  const paper = seed ?? areas.map((a) => a.label).join(" ");

  return (
    <figure className={[styles.root, className].filter(Boolean).join(" ")} style={style}>
      <div
        className={`${sheetStyles.sheet} ${styles.sheet}`}
        style={{ aspectRatio: String(ratio), ...foldVars(paper) }}
      >
        <MapCanvas camera={camera} areas={areas} outlines={outlines} still framed />
        <Wear level={wear} seed={paper} />
      </div>
      {legend && areas.length > 0 && (
        <figcaption>
          <ul className={styles.legend}>
            {areas.map((a, i) => (
              <li key={a.id}>
                <span
                  className={`${styles.swatch} ${INK_CLASS[a.ink ?? AREA_INKS[i % AREA_INKS.length]]}`}
                  aria-hidden="true"
                />
                {a.label}
              </li>
            ))}
          </ul>
        </figcaption>
      )}
    </figure>
  );
}
