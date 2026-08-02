/** Badge « pays exploré » du profil — tampon gagné ou emplacement à découvrir. */
export interface ExplorerBadgeProps {
  country: string;
  region?: string;
  /** Nombre de recettes goûtées (si explored) */
  count?: number;
  /** false = emplacement verrouillé « ? à explorer » */
  explored?: boolean;
  ink?: "red" | "blue" | "green" | "purple";
  shape?: "round" | "rect" | "oval" | "hex";
  /** Date du premier tampon */
  date?: string;
  style?: React.CSSProperties;
}
