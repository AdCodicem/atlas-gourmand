import type { CSSProperties, ReactNode } from "react";
import { Tag, type TagInk } from "../core/Tag";
import styles from "./FilterChips.module.css";

export interface FilterChipOption {
  /** English key — what `selected` and `onToggle` speak, never displayed */
  id: string;
  /** Displayed text */
  label: string;
  ink?: TagInk;
  /** The filter's sign — every tag carries one (see `Tag`) */
  icon?: ReactNode;
}

/** A row of multi-select filters (country, difficulty, time, diet). */
export interface FilterChipsProps {
  /** Group label, in capitals */
  label?: string;
  /** The filters — the id is always explicit, a label never serves as a key */
  options: FilterChipOption[];
  /** Selected ids */
  selected?: string[];
  onToggle?: (id: string) => void;
  style?: CSSProperties;
}

export function FilterChips({
  label,
  options = [],
  selected = [],
  onToggle,
  style,
}: FilterChipsProps) {
  return (
    <div className={styles.filters} style={style} role="group" aria-label={label}>
      {label && <span className={styles.label}>{label}</span>}
      {options.map((opt) => (
        <Tag
          key={opt.id}
          ink={opt.ink ?? "neutral"}
          icon={opt.icon}
          selected={selected.includes(opt.id)}
          onClick={() => onToggle?.(opt.id)}
        >
          {opt.label}
        </Tag>
      ))}
    </div>
  );
}
