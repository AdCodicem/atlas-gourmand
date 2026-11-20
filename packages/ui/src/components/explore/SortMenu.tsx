import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { useUiTranslation } from "../../i18n/i18n";
import styles from "./SortMenu.module.css";

/** One way to sort. */
export interface SortOption {
  /** English key */
  value: string;
  label: string;
  /** Sign before the label — an icon at the pen line */
  icon?: ReactNode;
}

/**
 * How the results are sorted: a button that says the current order with its sign, opening a
 * short menu of the others — each with its sign, the current one checked. A menu rather than
 * a native select, so the signs come along. Arrows move through it, Enter or a click picks,
 * Escape or a click outside puts it away, focus going back to the button.
 *
 * `wide` stretches the button to its box — half of a phone's sticky toolbar — and hides the
 * word « Trier », which stays its accessible name.
 * @startingPoint section="Explore" subtitle="A sort button opening a menu of orders with their signs" viewport="360x320"
 */
export interface SortMenuProps {
  options: SortOption[];
  value: string;
  onChange: (value: string) => void;
  /** The word before the button, and the menu's name — default « Trier » (`sortMenu.label`) */
  label?: string;
  /** Fills its box, the word hidden */
  wide?: boolean;
  className?: string;
  style?: CSSProperties;
}

export function SortMenu({
  options,
  value,
  onChange,
  label: labelProp,
  wide,
  className,
  style,
}: SortMenuProps) {
  const { t } = useUiTranslation();
  const label = labelProp ?? t("sortMenu.label");
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const current = options.find((o) => o.value === value) ?? options[0];

  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) button.current?.focus();
  };

  // focus the checked order on opening; put the menu away on a press outside
  useEffect(() => {
    if (!open) return;
    items.current[
      Math.max(
        0,
        options.findIndex((o) => o.value === value),
      )
    ]?.focus();
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const onKey = (e: KeyboardEvent) => {
    const list = items.current.filter(Boolean) as HTMLButtonElement[];
    const at = list.indexOf(document.activeElement as HTMLButtonElement);
    const go = (i: number) => list[(i + list.length) % list.length]?.focus();
    if (e.key === "ArrowDown") go(at + 1);
    else if (e.key === "ArrowUp") go(at - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(list.length - 1);
    else if (e.key === "Escape") close(true);
    else if (e.key === "Tab") close(false);
    else return;
    if (e.key !== "Tab") e.preventDefault();
  };

  return (
    <div
      ref={root}
      className={[styles.root, wide && styles.wide, className].filter(Boolean).join(" ")}
      style={style}
    >
      <span id={`${id}-label`} className={styles.word}>
        {label}
      </span>
      <button
        ref={button}
        type="button"
        className={styles.button}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-labelledby={`${id}-label ${id}-current`}
        onClick={() => setOpen(!open)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        {current?.icon && (
          <span className={styles.sign} aria-hidden="true">
            {current.icon}
          </span>
        )}
        <span id={`${id}-current`} className={styles.current}>
          {current?.label}
        </span>
        {/* Tabler's chevron-down */}
        <svg
          className={styles.chevron}
          viewBox="0 0 24 24"
          aria-hidden="true"
          data-open={open || undefined}
        >
          <path d="M6 9l6 6l6 -6" />
        </svg>
      </button>
      {open && (
        // eslint-disable-next-line jsx-a11y/interactive-supports-focus -- the focus goes to the menu's items (roving), never to the menu itself
        <div role="menu" aria-label={label} className={styles.menu} onKeyDown={onKey}>
          {options.map((o, i) => (
            <button
              key={o.value}
              ref={(el) => {
                items.current[i] = el;
              }}
              type="button"
              role="menuitemradio"
              aria-checked={o.value === value}
              tabIndex={-1}
              className={styles.item}
              onClick={() => {
                onChange(o.value);
                close(true);
              }}
            >
              {o.icon && (
                <span className={styles.sign} aria-hidden="true">
                  {o.icon}
                </span>
              )}
              <span className={styles.itemLabel}>{o.label}</span>
              {o.value === value && (
                /* Tabler's check */
                <svg className={styles.check} viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12l5 5l10 -10" />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
