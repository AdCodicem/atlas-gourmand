import type { CSSProperties } from "react";
import { scaleQty, type Ingredient } from "./scaling";
import styles from "./IngredientList.module.css";

/** Liste d'ingrédients recalculée selon le nombre de personnes (arrondis intelligents via scaling). */
export interface IngredientListProps {
  /** { name, qty, unit } — unit ∈ g, ml, œuf, c. à s., c. à c., gousse, oignon… ("" = sans unité) */
  ingredients: Ingredient[];
  /** Nombre de personnes pour lequel les qty sont écrites (défaut 4) */
  baseServings?: number;
  /** Nombre de personnes affiché (depuis PortionCalculator) */
  servings?: number;
  style?: CSSProperties;
}

export function IngredientList({
  ingredients = [],
  baseServings = 4,
  servings = 4,
  style,
}: IngredientListProps) {
  return (
    <ul className={styles.ing} style={style}>
      {ingredients.map((ing, i) => {
        const { qty, unit } = scaleQty(ing.qty, ing.unit, servings, baseServings);
        return (
          <li key={i}>
            <span className={styles.qty}>
              {qty} <em>{unit}</em>
            </span>
            <span>{ing.name}</span>
          </li>
        );
      })}
    </ul>
  );
}
