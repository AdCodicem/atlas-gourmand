/** Encadré « Carnet de route » — l'histoire du plat, voix de l'explorateur. */
export interface StoryCardProps {
  /** Défaut « Carnet de route » */
  title?: string;
  /** Icône Lucide (ex: notebook-pen, compass) */
  icon?: React.ReactNode;
  /** Signature lieu/date, rendue « — … » en manuscrit */
  place?: string;
  /** Le récit (1re personne, anecdotes sensorielles) */
  children: React.ReactNode;
  style?: React.CSSProperties;
}
