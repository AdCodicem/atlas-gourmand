import { useState, type CSSProperties } from "react";
import styles from "./PortionCalculator.module.css";

/**
 * Portion calculator — a stepper from 1 to 16 servings.
 * @startingPoint section="Recipe" subtitle="Servings stepper + recomputed ingredient list" viewport="700x420"
 */
export interface PortionCalculatorProps {
  /** Controlled mode: number of servings */
  value?: number;
  /** Uncontrolled mode (default 4) */
  defaultValue?: number;
  /** Default 1 */
  min?: number;
  /** Default 16 */
  max?: number;
  /** Label (default « Explorateurs à table ») */
  label?: string;
  onChange?: (servings: number) => void;
  style?: CSSProperties;
}

export function PortionCalculator({
  value,
  defaultValue = 4,
  min = 1,
  max = 16,
  label = "Explorateurs à table",
  onChange,
  style,
}: PortionCalculatorProps) {
  const [internal, setInternal] = useState(defaultValue);
  const n = value ?? internal;
  const set = (next: number) => {
    const v = Math.min(max, Math.max(min, next));
    if (value == null) setInternal(v);
    onChange?.(v);
  };
  return (
    <div className={styles.portion} style={style}>
      <span className={styles.label}>{label}</span>
      <span className={styles.ctrl}>
        <button
          className={styles.btn}
          aria-label="Moins"
          disabled={n <= min}
          onClick={() => set(n - 1)}
        >
          −
        </button>
        <span className={styles.n}>{n}</span>
        <button
          className={styles.btn}
          aria-label="Plus"
          disabled={n >= max}
          onClick={() => set(n + 1)}
        >
          +
        </button>
        <span className={styles.unit}>pers.</span>
      </span>
    </div>
  );
}
