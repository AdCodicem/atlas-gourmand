/** Rangée de filtres multi-sélection (pays, difficulté, temps, régime). */
export interface FilterChipsProps {
  /** Libellé du groupe, en capitales */
  label?: string;
  /** Chaînes ou { id, label, ink } */
  options: Array<string | { id: string; label: string; ink?: string }>;
  /** Ids sélectionnés */
  selected?: string[];
  onToggle?: (id: string) => void;
  style?: React.CSSProperties;
}
