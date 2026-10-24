import { Fragment, useState, type CSSProperties } from "react";
import { Checkbox } from "../core/Checkbox";
import { Peek, type PeekSheet } from "../core/Peek";
import { formatLine, type BasketLine } from "./basket";
import styles from "./ShoppingList.module.css";

/**
 * A shopping list you can check off — checked items are struck through.
 *
 * It shows an already merged basket (`addToBasket`): one line per foodstuff, whichever
 * recipes brought it in, with the quantities summed. Nothing is recomputed here — scaling
 * happened at add time, rounding happens at display time.
 */
export interface ShoppingListProps {
  /** Default « Liste de courses » */
  title?: string;
  /** The merged basket — `BasketLine[]`, not a recipe's raw ingredients */
  items: BasketLine[];
  /**
   * The checked refs, when the parent holds them — so that two lists showing the same
   * basket (a page and the header's drawer) agree, and a list that unmounts doesn't forget.
   * Without it the list keeps its own.
   */
  checked?: string[];
  /** Checked refs, on every change */
  onChange?: (checkedRefs: string[]) => void;
  /** Puts a remove button on every line — without it, the list never thins out */
  onRemove?: (ref: string) => void;
  /** Puts « Tout effacer » (clear all) at the foot of the list */
  onClear?: () => void;
  /**
   * Puts an « où le trouver » button on the lines that have a sheet: it opens the
   * foodstuff's sheet, where its addresses are. The name itself stays the checkbox's
   * label — a link inside it would toggle the line.
   */
  onOpen?: (ref: string) => void;
  /** Which refs have a sheet — default: all of them, as soon as `onOpen` is given */
  openable?: (ref: string) => boolean;
  /**
   * A quick look at the lines that have a sheet: return its card for those, `undefined`
   * for the others. The line then ends on the little card instead of the arrow — a `Peek`
   * whose card comes out on hover, focus or a first tap, and whose link opens the sheet
   * (`onOpen` when the card names no destination of its own). Never on the name: it checks
   * the line.
   */
  peek?: (ref: string) => PeekSheet | undefined;
  style?: CSSProperties;
}

export function ShoppingList({
  title = "Liste de courses",
  items = [],
  checked: held,
  onChange,
  onRemove,
  onClear,
  onOpen,
  openable = () => true,
  peek,
  style,
}: ShoppingListProps) {
  const [own, setOwn] = useState<Set<string>>(() => new Set());
  const checked = held ? new Set(held) : own;
  const setChecked = (next: Set<string>) => {
    if (!held) setOwn(next);
    onChange?.([...next]);
  };
  const toggle = (ref: string) => {
    const next = new Set(checked);
    if (next.has(ref)) next.delete(ref);
    else next.add(ref);
    setChecked(next);
  };
  // A removed line must not leave its check mark behind: the next time the same
  // foodstuff is added, it would come back already struck through. Same for a cleared list.
  const remove = (ref: string) => {
    if (checked.has(ref)) {
      const next = new Set(checked);
      next.delete(ref);
      setChecked(next);
    }
    onRemove?.(ref);
  };
  const clear = () => {
    if (checked.size > 0) setChecked(new Set());
    onClear?.();
  };
  const done = items.filter((l) => checked.has(l.ref)).length;
  return (
    <section className={styles.shop} style={style}>
      <header className={styles.head}>
        <h3 className={styles.title}>{title}</h3>
        <span className={styles.progress}>
          {done} / {items.length} dans le panier
        </span>
      </header>
      {items.length === 0 ? (
        <p className={styles.empty}>
          Rien dans la liste — les ingrédients d'une recette viennent s'y ajouter.
        </p>
      ) : (
        <ul>
          {items.map((line) => {
            const { amounts, name } = formatLine(line);
            const sheet = peek?.(line.ref);
            return (
              <li key={line.ref}>
                <Checkbox
                  strikeWhenChecked
                  checked={checked.has(line.ref)}
                  onChange={() => toggle(line.ref)}
                >
                  <span className={styles.qty}>
                    {amounts.map((a, i) => (
                      <Fragment key={a.unit || i}>
                        {i > 0 && " + "}
                        {a.qty}
                        {a.unit && (
                          <>
                            {" "}
                            <em>{a.unit}</em>
                          </>
                        )}
                      </Fragment>
                    ))}
                  </span>{" "}
                  {name}
                  {line.notes.map((n, i) => (
                    <em key={i} className={styles.nuance}>
                      {" "}
                      {n}
                    </em>
                  ))}
                </Checkbox>
                {sheet ? (
                  <Peek
                    variant="icon"
                    className={styles.peek}
                    label={`Aperçu et adresses : ${name}`}
                    {...sheet}
                    onOpen={sheet.onOpen ?? (onOpen && (() => onOpen(line.ref)))}
                  />
                ) : (
                  onOpen &&
                  openable(line.ref) && (
                    <button
                      type="button"
                      className={styles.open}
                      aria-label={`Où trouver : ${name}`}
                      title="Fiche et adresses"
                      onClick={() => onOpen(line.ref)}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M7 17 17 7" />
                        <path d="M7 7h10v10" />
                      </svg>
                    </button>
                  )
                )}
                {onRemove && (
                  <button
                    type="button"
                    className={styles.remove}
                    aria-label={`Retirer ${name}`}
                    onClick={() => remove(line.ref)}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <line x1="6" y1="6" x2="18" y2="18" />
                      <line x1="18" y1="6" x2="6" y2="18" />
                    </svg>
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {onClear && items.length > 0 && (
        <footer className={styles.foot}>
          <button type="button" className={styles.clear} onClick={clear}>
            Tout effacer
          </button>
        </footer>
      )}
    </section>
  );
}
