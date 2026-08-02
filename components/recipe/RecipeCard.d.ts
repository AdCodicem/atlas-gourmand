/**
 * Carte recette de listing — croquis + tampon visa débordant.
 * @startingPoint section="Recette" subtitle="Carte de listing avec tampon" viewport="360x330"
 */
export interface RecipeCardProps {
  /** Nom du plat en langue d'origine (diacritiques respectés) */
  title: string;
  /** Description française courte */
  subtitle?: string;
  /** Pays pour le tampon */
  country: string;
  region?: string;
  /** Encre du tampon (défaut "red") */
  ink?: "red" | "blue" | "green" | "purple";
  /** Forme du tampon (défaut "round") */
  stampShape?: "round" | "rect" | "oval" | "hex";
  /** Ex: "45 min" */
  time?: string;
  /** Icône horloge Lucide pour time */
  timeIcon?: React.ReactNode;
  /** Chaînes ou { label, ink } */
  tags?: Array<string | { label: string; ink?: string }>;
  /** URL du croquis ; sinon placeholder rayé */
  image?: string;
  /** Légende du placeholder (défaut = title) */
  imageNote?: string;
  onClick?: () => void;
  style?: React.CSSProperties;
}
