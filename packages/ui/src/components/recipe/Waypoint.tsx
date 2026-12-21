import type { CSSProperties, ElementType } from "react";
import { Link } from "../core/link";
import styles from "./Waypoint.module.css";
import {
  foldVars,
  INK_CLASS,
  MapCanvas,
  pinAngle,
  PinMark,
  sheetStyles,
  Wear,
  type MapArea,
  type MapInk,
  type MapWear,
} from "../map/sheet";
import { type CountrySubdivisions } from "../map/subdivisions";
import { countryLabel, type WorldCountry } from "../map/geo";
import { useSubdivisions, useWorldMap } from "../map/mapData";
import { formatCoords } from "../map/projection";
import { WAYPOINT_MIN_RATIO, WAYPOINT_RATIO, waypointCamera } from "./waypointFrame";
import { useUiTranslation } from "../../i18n/i18n";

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
 * paper, seen up close. It draws the countries its frame shows, each one whole
 * — those `@atlas-gourmand/ui/world-map` registers, or the few a page carries
 * (`outlines`, from that entry's `waypointOutlines`). In a detailed country it
 * draws the boundaries of its regions and departments too
 * (`@atlas-gourmand/ui/subdivisions`, or `borders`), and a place that is an
 * area rather than a town has its terroir washed in its ink (`terroir`).
 * @startingPoint section="Recipe" subtitle="A recipe's place: map vignette, pin and coordinates" viewport="420x420"
 */
export interface WaypointProps {
  /** City or region — the waypoint's title (« Hanoï ») */
  place: string;
  /** The country's identity: ISO 3166-1 alpha-2 code, any case (« VN ») */
  countryCode: string;
  /** Country as displayed, in the reader's language (« Viêt Nam ») — default: the dataset's name */
  country?: string;
  /** Latitude in decimal degrees (north positive) */
  lat: number;
  /** Longitude in decimal degrees (east positive) */
  lon: number;
  /** Eyebrow in capitals — default « D'où ça vient » (the catalog's `waypoint.eyebrow`); `""` to remove it */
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
  /**
   * The countries' outlines it draws, by ISO2 code — what `waypointOutlines` (from
   * `@atlas-gourmand/ui/world-map`) returns for the same `countryCode`, `lat`, `lon`, `frame` and
   * `ratio`: plain data, which a page's loader computes and carries, so its script imports no
   * map. Given, the waypoint reads nothing of the registry for its geography and draws as it would
   * from the whole world's; absent, it draws the outlines the `world-map` entry registers, and
   * only the atlas grid without them. Pass `country` with it: the dataset's French names come
   * with the registry.
   */
  outlines?: Readonly<Record<string, WorldCountry>>;
  /**
   * The inner boundaries it draws, by ISO2 code — what `waypointBorders` (from
   * `@atlas-gourmand/ui/subdivisions`) returns for the same framing: plain data a page's loader
   * carries, so its script imports no map. Absent, it draws its country's from the registry, if
   * that entry is imported and details it.
   */
  borders?: Readonly<Record<string, CountrySubdivisions>>;
  /**
   * The place's terroir, when it is an area rather than a town (the Avesnois, the Isan): 8 to 16
   * points in degrees, `[lon, lat]`, washed in the pin's ink over the map, and framed whole by the
   * vignette (`frame="region"`) — pass it to `waypointOutlines` and `waypointBorders` too. A town
   * stays a pin alone.
   */
  terroir?: MapArea["points"];
  /**
   * A stable id the waypoint's randomness grows from — the recipe's id. Given, it is the only input
   * of the folds, the crumple and the pin's lean, so the vignette is the same in every language
   * (and the pin leans as the recipe's own does on `AtlasMap`); without it they derive from the
   * place and the country as displayed, as before.
   */
  seed?: string;
  className?: string;
  style?: CSSProperties;
}

/** Without a page to lead to, the root is a button that submits nothing. */
const BUTTON = { type: "button" } as const;

export function Waypoint({
  place,
  countryCode,
  country: countryProp,
  lat,
  lon,
  eyebrow: eyebrowProp,
  frame = "region",
  ink,
  angle,
  coords = true,
  note,
  onClick,
  href,
  wear = true,
  ratio = WAYPOINT_RATIO,
  outlines,
  borders,
  terroir,
  seed,
  className,
  style,
}: WaypointProps) {
  const { t, locale } = useUiTranslation();
  const eyebrow = eyebrowProp ?? t("waypoint.eyebrow");
  // The country frames the place: from the outlines the page carries, or the registry's — empty on
  // a server render, the place then framed as if alone until they come.
  const registered = useWorldMap(!outlines);
  const world = outlines ?? registered;
  const { cc, geo, at, camera } = waypointCamera(
    { countryCode, lat, lon, frame, ratio, terroir },
    world,
  );
  // The journal's spelling wins over the dataset's.
  const country = countryProp ?? countryLabel(countryCode, locale, world);
  // Without a seed, the place and the country as written seed the paper and the pin.
  const paper = seed ?? `${place} ${country}`;
  const lean = angle ?? pinAngle(seed ?? `${place}${country}`);
  const [x, y] = camera.toSheet(at);
  // The map is fitted by the sheet's width and centered in its height: on a sheet its reading
  // stretched taller, a point off the frame's middle lies its share of the frame's height —
  // the width over the ratio — from the sheet's middle, not that share of the sheet's own height.
  const below = Number(((y - 50) / ratio).toFixed(3));
  const top = below ? `calc(50% ${below < 0 ? "-" : "+"} ${Math.abs(below)}cqi)` : "50%";

  const subdivisions = useSubdivisions(!borders);
  const own = borders ? undefined : subdivisions[cc];
  const inner = borders ?? (own ? { [cc]: own } : undefined);
  const areas: MapArea[] | undefined = terroir
    ? [{ id: "terroir", label: place, ink: ink ?? "red", points: terroir, deep: true }]
    : undefined;

  const Root: ElementType = href ? Link : onClick ? "button" : "div";

  return (
    <Root
      className={[styles.root, (href || onClick) && styles.live, ink && INK_CLASS[ink], className]
        .filter(Boolean)
        .join(" ")}
      style={{ ...foldVars(paper), ...style }}
      {...(href ? { href } : {})}
      {...(!href && onClick ? { ...BUTTON, onClick } : {})}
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
          {/* Still: the page carries the few countries the vignette shows, not the world's. */}
          <MapCanvas
            camera={camera}
            outlines={outlines}
            visited={geo ? new Set([cc]) : undefined}
            focus={geo ? cc : undefined}
            tint={ink ?? "red"}
            borders={inner}
            areas={areas}
            still
            minRatio={WAYPOINT_MIN_RATIO}
          />
          {/* The paper first — the pin is planted on top of it, not under it. */}
          <Wear level={wear} seed={paper} />
          {/* The pin is decorative: the reading below already names the place. */}
          <span className={styles.pin} style={{ left: `${x}%`, top }}>
            <PinMark angle={lean} />
          </span>
        </span>

        <span className={styles.legend}>
          {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
          <span className={styles.place}>{place}</span>
          <span className={styles.country}>{country}</span>
          {coords && <span className={styles.coords}>{formatCoords(lat, lon, locale)}</span>}
          {note && <span className={styles.note}>{note}</span>}
        </span>
      </span>
    </Root>
  );
}
