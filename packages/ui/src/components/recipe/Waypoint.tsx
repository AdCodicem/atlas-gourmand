import type { CSSProperties } from "react";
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
import { countryLabel, lookupCountry, lookupCountryCode } from "../map/geo";
import { boxOfPoints, formatCoords, padBox, project, WORLD_VIEW } from "../map/projection";

/** Cadrage de la vignette. */
export type WaypointFrame = "region" | "country";

/**
 * Le point d'étape d'une recette — où ce plat se mange, posé sur la page.
 *
 * Une vignette de la mappemonde cadrée sur le lieu, l'épingle plantée à ses
 * coordonnées réelles, et dessous le relevé : la ville, le pays, la latitude
 * et la longitude en degrés et minutes, comme on les note dans un carnet.
 * Cliquable, il ouvre la carte au même endroit — c'est son usage normal sur
 * une page recette.
 *
 * Il partage sa feuille, son pli et son épingle avec `AtlasMap` : c'est le
 * même papier, vu de plus près.
 * @startingPoint section="Recette" subtitle="Le lieu d'une recette : vignette de carte, épingle et coordonnées" viewport="420x420"
 */
export interface WaypointProps {
  /** Ville ou région — le titre du repère (« Hanoï ») */
  place: string;
  /** Pays, écrit comme dans le carnet (« Việt Nam ») ou en code ISO2 */
  country: string;
  /** Latitude en degrés décimaux (nord positif) */
  lat: number;
  /** Longitude en degrés décimaux (est positif) */
  lon: number;
  /** Sur-titre en capitales — défaut « D'où ça vient » ; `""` pour le retirer */
  eyebrow?: string;
  /** Cadrage : "region" (défaut, le lieu dans son coin de pays) ou "country" (le pays entier) */
  frame?: WaypointFrame;
  /** Encre de l'épingle et du pays — défaut : l'accent de la marque */
  ink?: MapInk;
  /** Angle d'accroche de l'épingle, en degrés — sinon la graine décide (±8°) */
  angle?: number;
  /** Relevé des coordonnées sous le lieu (défaut true) */
  coords?: boolean;
  /** Aparté manuscrit sous le relevé — « le trottoir de la rue Bát Đàn » */
  note?: string;
  /** Rend le repère cliquable : typiquement, ouvrir la carte sur ce lieu */
  onClick?: () => void;
  /** Lien, si le repère mène à une page plutôt qu'à une action */
  href?: string;
  /**
   * Usure du papier : true/"light" (défaut), "heavy", false. En usure légère,
   * une vignette étroite garde le grain et le jaunissement, sans les plis.
   */
  wear?: MapWear;
  /** Format de la vignette, largeur / hauteur — défaut 1.6 */
  ratio?: number;
  /** Texte de graine : les plis tombent toujours au même endroit */
  seed?: string;
  className?: string;
  style?: CSSProperties;
}

export function Waypoint({
  place,
  country,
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
  const geo = lookupCountry(country);

  /* Cadrage : le pays entier, ou une fenêtre autour du lieu assez large pour
     que le trait de côte garde le détail qu'on a gardé de lui. */
  const span = Math.max(6, (geo?.b[2] ?? 20) * 0.45);
  const camera = cameraOf(
    fitBox(WORLD_VIEW, ratio),
    fitBox(
      frame === "country" && geo ? padBox(geo.b, 0.16) : padBox(boxOfPoints([at], span), 0.3),
      ratio,
    ),
  );
  const [x, y] = camera.toSheet(at);

  const cc = lookupCountryCode(country);
  const Root = href ? "a" : onClick ? "button" : "div";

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
      {/* La mise en page est un cran sous la racine : c'est la racine qui porte
          le conteneur, et un élément ne peut pas être stylé par sa propre
          requête de conteneur. */}
      <span className={styles.body}>
        <span
          className={`${sheetStyles.sheet} ${styles.sheet}`}
          style={{ aspectRatio: String(ratio) }}
        >
          <MapCanvas
            camera={camera}
            visited={cc ? new Set([cc]) : undefined}
            focus={cc}
            tint={ink ?? "red"}
          />
          {/* Le papier d'abord — l'épingle est plantée dessus, pas dessous. */}
          <Wear level={wear} seed={seed ?? `${place} ${country}`} />
          {/* L'épingle est décorative : le relevé dessous dit déjà le lieu. */}
          <span className={styles.pin} style={{ left: `${x}%`, top: `${y}%` }}>
            <PinMark angle={angle ?? pinAngle(`${place}${country}`)} />
          </span>
        </span>

        <span className={styles.legend}>
          {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
          <span className={styles.place}>{place}</span>
          <span className={styles.country}>{countryLabel(country)}</span>
          {coords && <span className={styles.coords}>{formatCoords(lat, lon)}</span>}
          {note && <span className={styles.note}>{note}</span>}
        </span>
      </span>
    </Root>
  );
}
