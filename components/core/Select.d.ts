/** Select natif stylé carnet (chevron encre dessiné en CSS). */
export interface SelectProps {
  label?: string;
  /** Chaînes ou {value, label} */
  options: Array<string | { value: string; label: string }>;
  value?: string;
  onChange?: (e: any) => void;
  style?: React.CSSProperties;
}
