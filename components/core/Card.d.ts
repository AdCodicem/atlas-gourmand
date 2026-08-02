/** Carte papier — surface de base du carnet. */
export interface CardProps {
  /** Padding 24px (défaut true) */
  padded?: boolean;
  /** Lift au survol (cartes cliquables) */
  hover?: boolean;
  /** Variante pointillés « itinéraire » sur fond page */
  dashed?: boolean;
  /** Rotation en degrés (objets « collés », ex: -3) */
  tilt?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}
