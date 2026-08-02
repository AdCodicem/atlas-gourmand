/**
 * Tampon « visa » — signature visuelle d'Atlas Gourmand.
 * @startingPoint section="Tampons" subtitle="4 formes × 4 encres, effet encre usée" viewport="700x460"
 */
export interface StampProps {
  /** Forme : "round" (défaut, texte circulaire) | "rect" | "oval" | "hex" */
  shape?: "round" | "rect" | "oval" | "hex";
  /** Encre : "red" | "blue" | "green" | "purple" */
  ink?: "red" | "blue" | "green" | "purple";
  /** Pays, en capitales sur le tampon (ex: "Việt Nam") */
  country: string;
  /** Région/ville (ex: "Hanoï") */
  region?: string;
  /** Date manuscrite (ex: "12 mars 2026") */
  date?: string;
  /** Texte d'anneau/entête (défaut "Atlas Gourmand") */
  label?: string;
  /** Largeur px (round/hex: 160 ; rect: 210 ; oval: 220) */
  size?: number;
  /** Rotation degrés — utiliser --tilt-1..3 (−3 à 2) */
  tilt?: number;
  /** Encre usée/bavée (défaut true). false = rendu net */
  worn?: boolean;
  /** Animation « coup de tampon » à l'apparition */
  animate?: boolean;
  /** Symbole central (icône Lucide) — round et hex uniquement */
  children?: React.ReactNode;
  style?: React.CSSProperties;
}
