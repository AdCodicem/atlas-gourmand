import type { CSSProperties, ReactNode } from "react";
import styles from "./StoryCard.module.css";

/** Encadré « Carnet de route » — l'histoire du plat, voix de l'explorateur. */
export interface StoryCardProps {
  /** Défaut « Carnet de route » */
  title?: string;
  /** Icône Lucide (ex: notebook-pen, compass) */
  icon?: ReactNode;
  /** Signature lieu/date, rendue « — … » en manuscrit */
  place?: string;
  /** Le récit (1re personne, anecdotes sensorielles) */
  children: ReactNode;
  style?: CSSProperties;
}

export function StoryCard({
  title = "Carnet de route",
  icon,
  place,
  children,
  style,
}: StoryCardProps) {
  return (
    <aside className={styles.story} style={style}>
      <h3 className={styles.title}>
        {icon}
        {title}
      </h3>
      <p className={styles.body}>{children}</p>
      {place && <div className={styles.byline}>— {place}</div>}
    </aside>
  );
}
