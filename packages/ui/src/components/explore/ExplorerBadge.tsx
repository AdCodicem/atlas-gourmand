import type { CSSProperties } from "react";
import { Stamp, type StampInk, type StampShape } from "../stamps/Stamp";
import styles from "./ExplorerBadge.module.css";

/** Badge « pays exploré » du profil — tampon gagné ou emplacement à découvrir. */
export interface ExplorerBadgeProps {
  country: string;
  region?: string;
  /** Nombre de recettes goûtées (si explored) */
  count?: number;
  /** false = emplacement verrouillé « ? à explorer » */
  explored?: boolean;
  ink?: StampInk;
  shape?: StampShape;
  /** Date du premier tampon */
  date?: string;
  style?: CSSProperties;
}

export function ExplorerBadge({
  country,
  region,
  count,
  explored = true,
  ink = "red",
  shape = "round",
  date,
  style,
}: ExplorerBadgeProps) {
  return (
    <div className={`${styles.xbadge}${explored ? "" : ` ${styles.locked}`}`} style={style}>
      {explored ? (
        <Stamp
          country={country}
          region={region}
          ink={ink}
          shape={shape}
          size={
            shape === "rect" || shape === "oval" || shape === "trapeze" || shape === "banner"
              ? 124
              : shape === "postage"
                ? 80
                : 92
          }
          date={date}
          tilt={-2}
        />
      ) : (
        <span className={styles.lockedCircle}>?</span>
      )}
      <span className={styles.name}>{country}</span>
      <span className={styles.count}>
        {explored
          ? `${count} recette${(count ?? 0) > 1 ? "s" : ""} goûtée${(count ?? 0) > 1 ? "s" : ""}`
          : "à explorer…"}
      </span>
    </div>
  );
}
