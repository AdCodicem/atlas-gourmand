import type { ReactNode } from "react";
import {
  Beef,
  CakeSlice,
  Carrot,
  Coffee,
  Croissant,
  CupSoda,
  Cylinder,
  Droplet,
  Fish,
  Globe,
  Milk,
  Sandwich,
  ShoppingBag,
  Snowflake,
  Wheat,
  Wine,
  type LucideIcon,
  type LucideProps,
} from "lucide-react";
import { isZone, ShelfSign, type Aisle, type Stand } from "@atlas-gourmand/ui";

/** Lucide icon drawn with the brand's "pen" line (stroke 1.75, never an emoji). */
export function Icon({ icon: I, ...props }: { icon: LucideIcon } & LucideProps) {
  return <I strokeWidth={1.75} aria-hidden {...props} />;
}

/** The aisles Lucide has a sign for; spices and sauces are drawn by `ShelfSign`. */
const AISLE_ICONS: Record<Exclude<Aisle, "spices" | "sauces">, LucideIcon> = {
  produce: Carrot,
  bakery: Croissant,
  meat: Beef,
  seafood: Fish,
  deli: Sandwich,
  dairy: Milk,
  starches: Wheat,
  canned: Cylinder,
  world: Globe,
  oils: Droplet,
  baking: CakeSlice,
  breakfast: Coffee,
  drinks: CupSoda,
  wine: Wine,
  frozen: Snowflake,
};

/**
 * An aisle's sign, for `AisleRoute` and `AisleArranger`: a Lucide icon where Lucide has one,
 * the salt shaker and the squeeze bottle `ShelfSign` draws where it doesn't, a world zone's
 * outline, and a shopping bag for « Autres » — to be found elsewhere.
 */
export function shelfIcon(stand: Stand): ReactNode {
  if (stand === "others") return <Icon icon={ShoppingBag} />;
  if (isZone(stand)) return <ShelfSign sign={stand} />;
  if (stand === "spices") return <ShelfSign sign="salt-shaker" />;
  if (stand === "sauces") return <ShelfSign sign="ketchup-bottle" />;
  return <Icon icon={AISLE_ICONS[stand]} />;
}
