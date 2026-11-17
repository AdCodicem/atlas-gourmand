import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { useUiTranslation } from "../../i18n/i18n";
import styles from "./BasketButton.module.css";

/**
 * The basket in the site's header: it opens the shopping list from any page, and a small
 * vermilion dot counts its lines.
 *
 * It counts **lines** — one per foodstuff, whichever recipes brought it in — so the number
 * is what the list shows once it opens. Empty, the basket stands bare; past nine the dot
 * reads « 9+ ». It pulses when the count grows, so an add made further down the page
 * shows up top without taking the reader anywhere.
 */
export interface BasketButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children" | "aria-label"
> {
  /** How many lines the basket holds — `BasketLine[]`'s length */
  count: number;
  /** The basket icon (Lucide `ShoppingBasket`) — the package ships no icon of its own */
  icon: ReactNode;
  /** Accessible name, default « Liste de courses » (the catalog's `basketButton.label`) — the count is added to it (« , 3 lignes ») */
  label?: string;
}

export function BasketButton({ count, icon, label, className, ...rest }: BasketButtonProps) {
  // The dot pulses on a growing count only: removing a line or clearing the list is the
  // reader's own gesture, there's nothing to point at. Nor on the first render — a basket
  // that arrives filled from a previous visit hasn't just changed.
  const previous = useRef(count);
  const [pulses, setPulses] = useState(0);
  useEffect(() => {
    if (count > previous.current) setPulses((p) => p + 1);
    previous.current = count;
  }, [count]);

  const { t } = useUiTranslation();
  const shown = count > 9 ? "9+" : String(count);
  // The dot is a counter, not a label: the name says the exact count in words.
  const named = { label: label ?? t("basketButton.label") };
  const name =
    count > 0 ? t("basketButton.lines", { ...named, count }) : t("basketButton.empty", named);
  return (
    <button
      type="button"
      className={`${styles.button}${className ? ` ${className}` : ""}`}
      aria-label={name}
      title={name}
      data-a11y-counter={count > 0 || undefined}
      {...rest}
    >
      {icon}
      {count > 0 && (
        // A fresh key restarts the pulse at every add.
        <span
          key={pulses}
          className={`${styles.badge}${pulses > 0 ? ` ${styles.pulse}` : ""}`}
          aria-hidden="true"
        >
          {shown}
        </span>
      )}
    </button>
  );
}
