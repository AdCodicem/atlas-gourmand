import { Fragment } from "react";
import { formatLine, type BasketLine } from "./basket";
import styles from "./line.module.css";

/**
 * What a basket line says — its quantities, the catalog's name agreed to the count, its
 * buying criteria in italics — the same way wherever the list is shown. Shared by
 * `ShoppingList` and `AisleRoute`; not exported from the package.
 */
export function LineText({ line }: { line: BasketLine }) {
  const { amounts, name } = formatLine(line);
  return (
    <>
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
    </>
  );
}
