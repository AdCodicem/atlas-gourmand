/** Chip/étiquette pilule — neutre ou teintée encre de tampon. Cliquable si onClick. */
export interface TagProps {
  /** Teinte : "neutral" (défaut) | "red" | "blue" | "green" | "purple" */
  ink?: "neutral" | "red" | "blue" | "green" | "purple";
  /** État sélectionné (fond encre) — pour les filtres */
  selected?: boolean;
  onClick?: () => void;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}
