/** Case à cocher — coche verte « douane ». strikeWhenChecked barre le texte (liste de courses). */
export interface CheckboxProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (e: any) => void;
  /** Barre le libellé une fois coché (liste de courses) */
  strikeWhenChecked?: boolean;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}
