import type { CSSProperties, ReactNode } from "react";
import { useHeadingLevel, type HeadingLevel } from "../core/heading";
import type { TagInk } from "../core/Tag";
import btn from "../core/Button.module.css";
import styles from "./AddressBook.module.css";

/** One address: a shop, what it sells of the thing, at what price. */
export interface PartnerOffer {
  /** English key, never displayed */
  id: string;
  /** Shop name, as it writes itself (« L'Épicerie du Mékong ») */
  partner: string;
  /** What is sold, in French (« Botte fraîche, environ 50 g ») */
  product: string;
  /** Delivery, pickup — one short line */
  details?: string;
  /** Handwritten aside after the details (« lève lentement, à l'ombre ») */
  note?: string;
  /** Kind of offer, as a small capital label (« Frais », « Surgelé », « Kit ») */
  kind?: { label: string; ink?: TagInk };
  /** Price, in the currency's unit — formatted in French (2.4 → « 2,40 € ») */
  price: number;
  /** ISO 4217 currency — default "EUR" */
  currency?: string;
  /** The offer's page on the partner's site — opens in a new tab */
  href: string;
  /** A paid partnership — default true: labeled « partenaire », linked `rel="sponsored"` */
  sponsored?: boolean;
}

/**
 * Where to buy it — the journal's address book, bound with a wire spiral.
 *
 * One entry per offer: the shop, the « partenaire » label when the link is paid,
 * what is sold, the delivery, the kind of offer, the price written by hand and a
 * secondary link out — never the page's primary button. A sentence at the foot
 * says what « partenaire » means, as French law asks of paid links.
 * @startingPoint section="Explore" subtitle="Partner offers in a spiral-bound address book" viewport="620x460"
 */
export interface AddressBookProps {
  /** Default « Carnet d'adresses » */
  title?: string;
  offers: PartnerOffer[];
  /** Link label — default « Voir l'offre » */
  linkLabel?: string;
  /** Icon after the link label (an external-link arrow, 17px) */
  linkIcon?: ReactNode;
  /**
   * Transparency sentence at the foot, shown as soon as one offer is sponsored —
   * default: the French disclosure; `false` to remove it (only if it is said elsewhere)
   */
  disclosure?: ReactNode | false;
  /** Forces the heading's level — default: its `Section`'s */
  headingLevel?: HeadingLevel;
  className?: string;
  style?: CSSProperties;
}

const DISCLOSURE =
  "Les adresses marquées « partenaire » nous rémunèrent : si tu achètes par ces liens, Atlas Gourmand touche une commission. Le prix reste le même pour toi.";

function formatPrice(value: number, currency = "EUR") {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency }).format(value);
}

export function AddressBook({
  title = "Carnet d'adresses",
  offers,
  linkLabel = "Voir l'offre",
  linkIcon,
  disclosure = DISCLOSURE,
  headingLevel,
  className,
  style,
}: AddressBookProps) {
  const Title = `h${useHeadingLevel(headingLevel)}` as const;
  const anySponsored = offers.some((o) => o.sponsored !== false);
  return (
    <section className={[styles.book, className].filter(Boolean).join(" ")} style={style}>
      <span className={styles.spiral} aria-hidden="true">
        <span className={styles.holes} />
        <span className={styles.back} />
        <span className={styles.front} />
      </span>
      <Title className={styles.title}>{title}</Title>
      <ul className={styles.list}>
        {offers.map((o) => {
          const sponsored = o.sponsored !== false;
          return (
            <li key={o.id} className={styles.entry}>
              <div className={styles.main}>
                <p className={styles.partner}>
                  {o.partner}
                  {sponsored && <span className={styles.paid}>partenaire</span>}
                </p>
                <p className={styles.product}>{o.product}</p>
                {(o.details || o.note) && (
                  <p className={styles.details}>
                    {o.details}
                    {o.details && o.note && " · "}
                    {o.note && <span className={styles.note}>{o.note}</span>}
                  </p>
                )}
              </div>
              <div className={styles.side}>
                {o.kind && (
                  <span className={`${styles.kind} ${styles[o.kind.ink ?? "neutral"]}`}>
                    {o.kind.label}
                  </span>
                )}
                <span className={styles.price}>{formatPrice(o.price, o.currency)}</span>
                <a
                  className={`${btn.btn} ${btn.sm} ${btn.secondary} ${styles.link}`}
                  href={o.href}
                  target="_blank"
                  rel={sponsored ? "sponsored noopener noreferrer" : "noopener noreferrer"}
                  aria-label={`${linkLabel} : ${o.product}, ${o.partner} (nouvel onglet)`}
                >
                  {linkLabel}
                  {linkIcon}
                </a>
              </div>
            </li>
          );
        })}
      </ul>
      {anySponsored && disclosure !== false && <p className={styles.disclosure}>{disclosure}</p>}
    </section>
  );
}
