/**
 * Bouton principal d'Atlas Gourmand.
 * @startingPoint section="Core" subtitle="Boutons primaire, secondaire, ghost" viewport="700x420"
 */
export interface ButtonProps {
  /** "primary" (vermillon, 1 max par vue) | "secondary" (cadre encre) | "ghost" */
  variant?: "primary" | "secondary" | "ghost";
  /** "md" 44px (défaut) | "sm" 36px */
  size?: "md" | "sm";
  /** Icône Lucide (élément SVG 18px) placée avant le libellé */
  icon?: React.ReactNode;
  /** Pleine largeur */
  full?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  children?: React.ReactNode;
}
