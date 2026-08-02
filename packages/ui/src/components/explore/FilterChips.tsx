import type { CSSProperties } from "react";
import { Tag, type TagInk } from "../core/Tag";
import styles from "./FilterChips.module.css";

export interface FilterChipOption {
  id: string;
  label: string;
  ink?: TagInk;
}

/** Rangée de filtres multi-sélection (pays, difficulté, temps, régime). */
export interface FilterChipsProps {
  /** Libellé du groupe, en capitales */
  label?: string;
  /** Chaînes ou { id, label, ink } */
  options: Array<string | FilterChipOption>;
  /** Ids sélectionnés */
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
      {options.map((o) => {
        const opt = typeof o === "string" ? { id: o, label: o, ink: undefined } : o;
        return (
          <Tag
            key={opt.id}
            ink={opt.ink ?? "neutral"}
            selected={selected.includes(opt.id)}
            onClick={() => onToggle?.(opt.id)}
          >
            {opt.label}
          </Tag>
        );
      })}
    </div>
  );
}
