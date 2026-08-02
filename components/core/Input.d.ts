/** Champ texte avec label capitales, icône optionnelle, hint. */
export interface InputProps {
  /** Label au-dessus, rendu en capitales espacées */
  label?: string;
  /** Aide sous le champ */
  hint?: string;
  /** Icône Lucide affichée à gauche dans le champ */
  icon?: React.ReactNode;
  placeholder?: string;
  value?: string;
  onChange?: (e: any) => void;
  type?: string;
  style?: React.CSSProperties;
}
