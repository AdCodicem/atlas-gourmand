import type { CSSProperties, ReactNode } from "react";
import { jitter } from "../../seed";
import styles from "./CatalogCard.module.css";
import { tiltRotate } from "../../display";
import { uiT, useUiTranslation, type UiKey } from "../../i18n/i18n";

/** "label": the technical sheet under a drawing | "bristol": a ruled index card pasted in the journal. */
export type CatalogCardVariant = "label" | "bristol";

/** One line of the record: a printed field name, a handwritten value. */
export interface CatalogRow {
  /** Printed field name, in capitals on the card (« Famille », « Provenance ») */
  label: string;
  /** Handwritten value */
  value: ReactNode;
  /** A scientific name: set in italic serif, not by hand (« Eryngium foetidum L. ») */
  latin?: boolean;
  /** BCP 47 language of the value when it isn't French (« vi » for ngò gai) */
  lang?: string;
  /**
   * A name, never translated (`translate="no"`): a family's Latin name, an object's own names — a
   * scientific name or a value in its own language is one too
   */
  name?: boolean;
}

/**
 * The record of something catalogued — a foodstuff, an object or a gesture: facts, never an invented provenance.
 *
 * `label` is the technical sheet set under a botanical drawing: a double ink
 * rule, printed field names, the values written by hand. `bristol` is the
 * inventory card of a cabinet of curiosities: a ruled index card with its red
 * header rule, pasted into the journal, so it takes a tilt (drawn from the
 * seed unless given). Both keep the same API: a title, a reference number,
 * rows of field / value. A page that exists in several languages passes a
 * `seed` (the record's id), so the card leans the same way in all of them.
 * @startingPoint section="Core" subtitle="Technical sheet or ruled inventory card" viewport="460x320"
 */
export interface CatalogCardProps {
  /**
   * Header, left — default « Fiche technique » (label) or « Inventaire du voyageur » (bristol);
   * “Technical sheet”, “Traveler’s inventory” in English (`catalogCard.titles`)
   */
  title?: string;
  /** Header, right, written as is (« n° 027 », « Objet n° 012 ») */
  reference?: string;
  /** The record's lines, in reading order */
  rows: CatalogRow[];
  /** "label" (default) | "bristol" */
  variant?: CatalogCardVariant;
  /** Bristol only: rotation in degrees (use --tilt-1..3, −3 to 2) — default: drawn from the seed */
  tilt?: number;
  /**
   * Seed of the tilt — a stable id (the pantry ref, the utensil's id), never a displayed text:
   * when given, it is the only input of the tilt, so the card leans the same way in every
   * language. Default: the title (the reference catalog's when none is given) + the reference.
   */
  seed?: string;
  className?: string;
  style?: CSSProperties;
}

const TITLES: Record<CatalogCardVariant, UiKey> = {
  label: "catalogCard.titles.label",
  bristol: "catalogCard.titles.bristol",
};

export function CatalogCard({
  title,
  reference,
  rows,
  variant = "label",
  tilt,
  seed,
  className,
  style,
}: CatalogCardProps) {
  const { t } = useUiTranslation();
  const heading = title ?? t(TITLES[variant]);
  // Only the index card is pasted into the journal: the label is printed with the page. Without
  // a seed, a default title is read from the reference (French) catalog, whatever the language:
  // the tilt never follows a translation of the component's own words.
  const seedTitle = title ?? uiT("fr")(TITLES[variant]);
  const angle =
    variant === "bristol" ? (tilt ?? jitter(seed ?? `${seedTitle}${reference}`, 1.6)) : 0;
  return (
    <section
      className={[styles.root, styles[variant], className].filter(Boolean).join(" ")}
      style={{ ...(angle ? { transform: tiltRotate(angle) } : null), ...style }}
      aria-label={reference ? t("catalogCard.name", { title: heading, reference }) : heading}
    >
      <div className={styles.body}>
        <header className={styles.head}>
          <span>{heading}</span>
          {reference && <span>{reference}</span>}
        </header>
        <dl className={styles.rows}>
          {rows.map((r) => (
            <div key={r.label} className={styles.row}>
              <dt>{r.label}</dt>
              <dd
                className={r.latin ? styles.latin : undefined}
                lang={r.lang}
                translate={r.name || r.latin || r.lang ? "no" : undefined}
              >
                {r.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
