/**
 * Calculette de portions — stepper 1 à 16 personnes.
 * @startingPoint section="Recette" subtitle="Stepper de portions + liste d'ingrédients recalculée" viewport="700x420"
 */
export interface PortionCalculatorProps {
  /** Mode contrôlé : nombre de personnes */
  value?: number;
  /** Mode non contrôlé (défaut 4) */
  defaultValue?: number;
  min?: number; // défaut 1
  max?: number; // défaut 16
  /** Libellé (défaut « Explorateurs à table ») */
  label?: string;
  onChange?: (servings: number) => void;
  style?: React.CSSProperties;
}
