/** Liste d'ingrédients recalculée selon le nombre de personnes (arrondis intelligents via scaling.js). */
export interface IngredientListProps {
  /** { name, qty, unit } — unit ∈ g, ml, œuf, c. à s., c. à c., gousse, oignon… ("" = sans unité) */
  ingredients: Array<{ name: string; qty: number; unit: string }>;
  /** Nombre de personnes pour lequel les qty sont écrites (défaut 4) */
  baseServings?: number;
  /** Nombre de personnes affiché (depuis PortionCalculator) */
  servings?: number;
  style?: React.CSSProperties;
}
