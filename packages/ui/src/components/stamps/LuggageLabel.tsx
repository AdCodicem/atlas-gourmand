import type { CSSProperties } from "react";
import { useUiTranslation } from "../../i18n/i18n";
import { tiltRotate } from "../../display";
import { jitter } from "../../seed";
import { imageAttrs, warnMissingAlt, type ImageSource } from "../core/image";
import type { StampInk } from "./Stamp";
import styles from "./LuggageLabel.module.css";

/** A luggage label's cut. */
export type LuggageLabelShape = "round" | "oval" | "rect" | "tall";

/**
 * A luggage label — the journal's achievements, pasted on a trunk at every stop like the hotel and
 * shipping-line labels of old. Earned, it is a picture (an image with nothing written on it),
 * pasted and tilted from its seed; until the picture exists, the striped « [étiquette : …] »
 * placeholder stands in, circled in its ink. Not earned yet, it is a dashed slot of its shape holding
 * its condition and how far along it is; a secret one holds a « ? » alone. The date and what earned
 * it are written beside it by the page, never on it.
 * @startingPoint section="Stamps" subtitle="Luggage label, earned or still to earn" viewport="420x260"
 */
export interface LuggageLabelProps {
  /** The label's name — the placeholder writes it, and it names the picture when `imageAlt` doesn't */
  name: string;
  shape: LuggageLabelShape;
  /** Its visa ink — the border of the placeholder, the main ink of its picture */
  ink?: StampInk;
  /** Earned (pasted), locked (a slot with its condition), or secret (a slot with a « ? ») */
  state?: "earned" | "locked" | "secret";
  /** The picture, once it exists — cut out in the label's shape, on a transparent ground */
  image?: ImageSource;
  /** What the picture shows */
  imageAlt?: string;
  /** Locked: the condition, in a few words (« Cuisine dans cinq pays. ») */
  condition?: string;
  /** Locked: how far along it is */
  progress?: { n: number; of: number };
  /** Its width, in px or any CSS length; the height follows its shape */
  width?: number | string;
  /** A stable id its tilt grows from — the label's id — so it is the same in every language */
  seed?: string;
  /** A tilt in degrees, instead of the seeded one */
  tilt?: number;
  className?: string;
  style?: CSSProperties;
}

export function LuggageLabel({
  name,
  shape,
  ink = "red",
  state = "earned",
  image,
  imageAlt,
  condition,
  progress,
  width,
  seed,
  tilt,
  className,
  style,
}: LuggageLabelProps) {
  const { t } = useUiTranslation();
  warnMissingAlt("LuggageLabel", image, imageAlt);
  const earned = state === "earned";
  // A pasted object leans; a slot still to fill stands straight.
  const angle = earned ? (tilt ?? jitter(seed ?? name, 4)) : 0;
  const pct = progress ? Math.round((Math.min(progress.n, progress.of) / progress.of) * 100) : 0;
  return (
    <div
      className={[styles.label, styles[shape], earned ? styles.earned : styles.slot, className]
        .filter(Boolean)
        .join(" ")}
      data-ink={ink}
      style={{
        width: typeof width === "number" ? `${width}px` : width,
        transform: angle ? tiltRotate(angle) : undefined,
        ...style,
      }}
    >
      {earned ? (
        image ? (
          <img className={styles.picture} {...imageAttrs(image)} alt={imageAlt ?? ""} />
        ) : (
          <span className={styles.placeholder}>{t("luggageLabel.placeholder", { name })}</span>
        )
      ) : state === "secret" ? (
        <span className={styles.secret} aria-hidden="true">
          ?
        </span>
      ) : (
        <span className={styles.locked}>
          {condition && <span className={styles.condition}>{condition}</span>}
          {progress && (
            <>
              <span className={styles.bar} aria-hidden="true">
                <span style={{ width: `${pct}%` }} />
              </span>
              <span className={styles.count}>
                {t("luggageLabel.progress", { n: progress.n, of: progress.of })}
              </span>
            </>
          )}
        </span>
      )}
    </div>
  );
}
