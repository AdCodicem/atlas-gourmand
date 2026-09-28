import type { CSSProperties } from "react";
import { Stamp, type StampInk, type StampShape } from "../stamps/Stamp";
import styles from "./ExplorerBadge.module.css";

/** The profile's "explored country" badge — a stamp earned, or a slot still to discover. */
export interface ExplorerBadgeProps {
  /** The country's identity: ISO 3166-1 alpha-2 code, any case (« VN ») */
  countryCode: string;
  /** Country as displayed, on the stamp and under it (« Việt Nam ») */
  country: string;
  region?: string;
  /** Number of recipes tasted (if explored) */
  count?: number;
  /** false = locked slot « ? à explorer » */
  explored?: boolean;
  ink?: StampInk;
  shape?: StampShape;
  style?: CSSProperties;
}

export function ExplorerBadge({
  countryCode,
  country,
  region,
  count,
  explored = true,
  ink = "red",
  shape = "round",
  style,
}: ExplorerBadgeProps) {
  return (
    <div className={`${styles.xbadge}${explored ? "" : ` ${styles.locked}`}`} style={style}>
      {explored ? (
        <Stamp
          countryCode={countryCode}
          country={country}
          region={region}
          ink={ink}
          shape={shape}
          size={
            shape === "rect" || shape === "oval" || shape === "trapezoid" || shape === "banner"
              ? 124
              : shape === "postage"
                ? 80
                : 92
          }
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
