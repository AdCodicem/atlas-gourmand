import type { CSSProperties, ElementType } from "react";
import { Link } from "../core/link";
import styles from "./Waypoint.module.css";
import {
  cameraOf,
  fitBox,
  foldVars,
  INK_CLASS,
  MapCanvas,
  pinAngle,
  PinMark,
  sheetStyles,
  Wear,
  type MapInk,
  type MapWear,
} from "../map/sheet";
import { countryLabel, worldMap } from "../map/geo";
import { boxOfPoints, formatCoords, padBox, project, WORLD_VIEW } from "../map/projection";

/** Framing of the vignette. */
export type WaypointFrame = "region" | "country";

/**
 * A recipe's stopover — where this dish is eaten, laid on the page.
 *
 * A vignette of the world map framed on the place, the pin planted at its real
 * coordinates, and below it the reading: the city, the country, the latitude
 * and longitude in degrees and minutes, the way you'd note them in a journal.
 * Clickable, it opens the map at the same spot — that's its normal use on a
 * recipe page.
 *
 * It shares its sheet, its fold and its pin with `AtlasMap`: it's the same
 * paper, seen up close.
 * @startingPoint section="Recipe" subtitle="A recipe's place: map vignette, pin and coordinates" viewport="420x420"
 */
export interface WaypointProps {
  /** City or region — the waypoint's title (« Hanoï ») */
  place: string;
  /** The country's identity: ISO 3166-1 alpha-2 code, any case (« VN ») */
  countryCode: string;
  /** Country as displayed, written as in the journal (« Việt Nam ») — default: the dataset's name */
  country?: string;
  /** Latitude in decimal degrees (north positive) */
  lat: number;
  /** Longitude in decimal degrees (east positive) */
  lon: number;
  /** Eyebrow in capitals — default « D'où ça vient » (where it comes from); `""` to remove it */
  eyebrow?: string;
  /** Framing: "region" (default, the place in its corner of the country) or "country" (the whole country) */
  frame?: WaypointFrame;
  /** Ink of the pin and the country — default: the brand accent */
  ink?: MapInk;
  /** The pin's lean, in degrees — otherwise the seed decides (±8°) */
  angle?: number;
  /** Coordinates reading under the place (default true) */
  coords?: boolean;
  /** Handwritten aside under the reading — « le trottoir de la rue Bát Đàn » */
  note?: string;
  /** Makes the waypoint clickable: typically, to open the map on this place */
  onClick?: () => void;
  /** Link, if the waypoint leads to a page rather than to an action — drawn by the app's router (`LinkProvider`) */
  href?: string;
  /**
   * Paper wear: true/"light" (default), "heavy", false. With light wear,
   * a narrow vignette keeps the grain and the yellowing, without the folds.
   */
  wear?: MapWear;
  /** Vignette aspect, width / height — default 1.6 */
  ratio?: number;
  /** Seed text: the folds always fall in the same place */
  seed?: string;
  className?: string;
  style?: CSSProperties;
}

export function Waypoint({
  place,
  countryCode,
  country: countryProp,
  lat,
  lon,
  eyebrow = "D'où ça vient",
  frame = "region",
  ink,
  angle,
  coords = true,
  note,
  onClick,
  href,
  wear = true,
  ratio = 1.6,
  seed,
  className,
  style,
}: WaypointProps) {
  const at = project(lon, lat);
  const cc = countryCode.toLowerCase();
  const geo = worldMap()[cc];
  // The journal's spelling wins over the dataset's; it also seeds the paper.
  const country = countryProp ?? countryLabel(countryCode);

  /* Framing: the whole country, or a window around the place wide enough for
     the coastline to keep the detail that was kept of it. */
  const span = Math.max(6, (geo?.b[2] ?? 20) * 0.45);
  const camera = cameraOf(
    fitBox(WORLD_VIEW, ratio),
    fitBox(
      frame === "country" && geo ? padBox(geo.b, 0.16) : padBox(boxOfPoints([at], span), 0.3),
      ratio,
    ),
  );
  const [x, y] = camera.toSheet(at);

  const Root: ElementType = href ? Link : onClick ? "button" : "div";

  return (
    <Root
      className={[styles.root, (href || onClick) && styles.live, ink && INK_CLASS[ink], className]
        .filter(Boolean)
        .join(" ")}
      style={{ ...foldVars(seed ?? `${place} ${country}`), ...style }}
      {...(href ? { href } : {})}
      {...(!href && onClick ? { type: "button" as const, onClick } : {})}
      {...(href && onClick ? { onClick } : {})}
    >
      {/* The layout is one level below the root: the root is what carries
          the container, and an element can't be styled by its own
          container query. */}
      <span className={styles.body}>
        <span
          className={`${sheetStyles.sheet} ${styles.sheet}`}
          style={{ aspectRatio: String(ratio) }}
        >
          <MapCanvas
            camera={camera}
            visited={geo ? new Set([cc]) : undefined}
            focus={geo ? cc : undefined}
            tint={ink ?? "red"}
          />
          {/* The paper first — the pin is planted on top of it, not under it. */}
          <Wear level={wear} seed={seed ?? `${place} ${country}`} />
          {/* The pin is decorative: the reading below already names the place. */}
          <span className={styles.pin} style={{ left: `${x}%`, top: `${y}%` }}>
            <PinMark angle={angle ?? pinAngle(`${place}${country}`)} />
          </span>
        </span>

        <span className={styles.legend}>
          {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
          <span className={styles.place}>{place}</span>
          <span className={styles.country}>{country}</span>
          {coords && <span className={styles.coords}>{formatCoords(lat, lon)}</span>}
          {note && <span className={styles.note}>{note}</span>}
        </span>
      </span>
    </Root>
  );
}
