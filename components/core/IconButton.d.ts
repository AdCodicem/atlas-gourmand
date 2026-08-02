/** Bouton carré icône seule (favoris, fermer, stepper…). */
export interface IconButtonProps {
  /** "ghost" (défaut) | "outline" cadre encre */
  variant?: "ghost" | "outline";
  /** "md" 44px (défaut) | "sm" 36px */
  size?: "md" | "sm";
  /** Libellé accessible (aria-label + title) — obligatoire */
  label: string;
  disabled?: boolean;
  onClick?: () => void;
  /** L'icône (SVG Lucide) */
  children: React.ReactNode;
}
