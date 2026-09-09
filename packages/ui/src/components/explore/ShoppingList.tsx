import { Fragment, useState, type CSSProperties } from "react";
import { Checkbox } from "../core/Checkbox";
import { formatLine, type BasketLine } from "./basket";
import styles from "./ShoppingList.module.css";

/**
 * Liste de courses cochable — les articles cochés sont barrés.
 *
 * Elle affiche un panier déjà fusionné (`addToBasket`) : une ligne par denrée, quelles que
 * soient les recettes qui l'ont apportée, et les quantités additionnées. Rien n'est
 * recalculé ici — la mise à l'échelle a eu lieu à l'ajout, l'arrondi a lieu à l'affichage.
 */
export interface ShoppingListProps {
  /** Défaut « Liste de courses » */
  title?: string;
  /** Le panier fusionné — `BasketLine[]`, pas les ingrédients bruts d'une recette */
  items: BasketLine[];
  /** Refs cochées à chaque changement */
  onChange?: (checkedRefs: string[]) => void;
  /** Pose un retrait sur chaque ligne — sans lui, la liste ne se dégarnit pas */
  onRemove?: (ref: string) => void;
  /** Pose « Tout effacer » en pied de liste */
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
  // Une ligne retirée ne doit pas laisser sa coche derrière elle : au prochain
  // ajout de la même denrée, elle reviendrait barrée d'avance.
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
                  {line.notes.map((n) => (
                    <em key={n} className={styles.nuance}>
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
