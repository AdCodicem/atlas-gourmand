/** Liste de courses cochable — les articles cochés sont barrés. */
export interface ShoppingListProps {
  /** Défaut « Liste de courses » */
  title?: string;
  items: Array<{ id: string; label: string }>;
  /** Ids cochés à chaque changement */
  onChange?: (checkedIds: string[]) => void;
  style?: React.CSSProperties;
}
