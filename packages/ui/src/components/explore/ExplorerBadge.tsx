import type { CSSProperties } from "react";
import { useUiTranslation } from "../../i18n/i18n";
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
  /**
   * A stable id the stamp's wear grows from — the country's code, say — so the badge is the same
   * in every language; without it, the printed country and region seed it (`Stamp`'s `seed`).
   */
  seed?: string;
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
  seed,
  style,
}: ExplorerBadgeProps) {
  const { t } = useUiTranslation();
  return (
    <div className={`${styles.xbadge}${explored ? "" : ` ${styles.locked}`}`} style={style}>
      {explored ? (
        <Stamp
          countryCode={countryCode}
          country={country}
          region={region}
          ink={ink}
          shape={shape}
          seed={seed}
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
        {explored ? t("explorerBadge.tasted", { count: count ?? 0 }) : t("explorerBadge.toExplore")}
      </span>
    </div>
  );
}
