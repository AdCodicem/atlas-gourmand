import { useId, type MouseEvent, type ReactNode } from "react";
import { useUiTranslation } from "../../i18n/i18n";
import styles from "./InfoTip.module.css";

/**
 * A small « (i) » that explains a choice without taking a line: the explanation shows on
 * hover and on focus, in ink on paper, and is the button's description for a screen reader.
 * It can sit inside a `<label>`: clicking it never ticks the box.
 */
export interface InfoTipProps {
  /** What the sign explains — the button's name: « À propos de : aux fourneaux » */
  about: string;
  /** The explanation */
  children: ReactNode;
}

export function InfoTip({ about, children }: InfoTipProps) {
  const id = useId();
  const { t } = useUiTranslation();
  const stop = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };
  return (
    <span className={styles.tip}>
      <button
        type="button"
        className={styles.sign}
        aria-label={t("infoTip.about", { about })}
        aria-describedby={id}
        onClick={stop}
      >
        {/* Tabler's info-circle */}
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" />
          <path d="M12 9h.01" />
          <path d="M11 12h1v4h1" />
        </svg>
      </button>
      <span role="tooltip" id={id} className={styles.bubble}>
        {children}
      </span>
    </span>
  );
}
