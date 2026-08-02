import { useState, type CSSProperties } from "react";
import { Checkbox } from "../core/Checkbox";
import styles from "./ShoppingList.module.css";

export interface ShoppingListItem {
  id: string;
  label: string;
}

/** Liste de courses cochable — les articles cochés sont barrés. */
export interface ShoppingListProps {
  /** Défaut « Liste de courses » */
  title?: string;
  items: ShoppingListItem[];
  /** Ids cochés à chaque changement */
  onChange?: (checkedIds: string[]) => void;
  style?: CSSProperties;
}

export function ShoppingList({
  title = "Liste de courses",
  items = [],
  onChange,
  style,
}: ShoppingListProps) {
  const [checked, setChecked] = useState<Set<string>>(() => new Set());
  const toggle = (id: string) => {
    const next = new Set(checked);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setChecked(next);
    onChange?.([...next]);
  };
  return (
    <section className={styles.shop} style={style}>
      <header className={styles.head}>
        <h3 className={styles.title}>{title}</h3>
        <span className={styles.progress}>
          {checked.size} / {items.length} dans le panier
        </span>
      </header>
      <ul>
        {items.map((it) => (
          <li key={it.id}>
            <Checkbox strikeWhenChecked checked={checked.has(it.id)} onChange={() => toggle(it.id)}>
              {it.label}
            </Checkbox>
          </li>
        ))}
      </ul>
    </section>
  );
}
