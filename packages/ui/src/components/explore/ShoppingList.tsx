import { Fragment, useState, type CSSProperties } from "react";
import { Checkbox } from "../core/Checkbox";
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
  /** Checked refs, on every change */
  onChange?: (checkedRefs: string[]) => void;
  /** Puts a remove button on every line — without it, the list never thins out */
  onRemove?: (ref: string) => void;
  /** Puts « Tout effacer » (clear all) at the foot of the list */
  onClear?: () => void;
  style?: CSSProperties;
}

export function ShoppingList({
  title = "Liste de courses",
  items = [],
  onChange,
  onRemove,
  onClear,
  style,
}: ShoppingListProps) {
  const [checked, setChecked] = useState<Set<string>>(() => new Set());
  const toggle = (ref: string) => {
    const next = new Set(checked);
    if (next.has(ref)) next.delete(ref);
    else next.add(ref);
    setChecked(next);
    onChange?.([...next]);
  };
  // A removed line must not leave its check mark behind: the next time the same
  // foodstuff is added, it would come back already struck through.
  const remove = (ref: string) => {
    if (checked.has(ref)) {
      const next = new Set(checked);
      next.delete(ref);
      setChecked(next);
      onChange?.([...next]);
    }
    onRemove?.(ref);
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
          <button type="button" className={styles.clear} onClick={onClear}>
            Tout effacer
          </button>
        </footer>
      )}
    </section>
  );
}
