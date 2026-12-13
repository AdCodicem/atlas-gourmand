import type { ReactNode } from "react";
import {
  IconBottle,
  IconBread,
  IconCake,
  IconCarrot,
  IconCoffee,
  IconCylinder,
  IconDroplet,
  IconFish,
  IconGlassFull,
  IconMeat,
  IconMilk,
  IconSausage,
  IconShoppingBag,
  IconSnowflake,
  IconWheat,
  IconWorld,
} from "@tabler/icons-react";
import { Icon, type IconComponent } from "@atlas-gourmand/site";
import { isZone, ShelfSign, type Aisle, type Stand } from "@atlas-gourmand/ui";

// The `Icon` wrapper is the frame's (`@atlas-gourmand/site`): the screens and the stories draw with it.
export { Icon, type IconComponent, type IconProps } from "@atlas-gourmand/site";

/** The aisles Tabler has a sign for; spices and sauces are drawn by `ShelfSign`. */
export const AISLE_ICONS: Record<Exclude<Aisle, "spices" | "sauces">, IconComponent> = {
  produce: IconCarrot,
  bakery: IconBread,
  meat: IconMeat,
  seafood: IconFish,
  deli: IconSausage,
  dairy: IconMilk,
  starches: IconWheat,
  canned: IconCylinder,
  world: IconWorld,
  oils: IconDroplet,
  baking: IconCake,
  breakfast: IconCoffee,
  drinks: IconBottle,
  wine: IconGlassFull,
  frozen: IconSnowflake,
};

/**
 * An aisle's sign, for `AisleRoute` and `AisleArranger`: a Tabler icon where Tabler has one,
 * the salt shaker and the squeeze bottle `ShelfSign` draws where it doesn't, a world zone's
 * outline, and a shopping bag for « Autres » — to be found elsewhere.
 */
export function shelfIcon(stand: Stand): ReactNode {
  if (stand === "others") return <Icon icon={IconShoppingBag} />;
  if (isZone(stand)) return <ShelfSign sign={stand} />;
  if (stand === "spices") return <ShelfSign sign="salt-shaker" />;
  if (stand === "sauces") return <ShelfSign sign="ketchup-bottle" />;
  return <Icon icon={AISLE_ICONS[stand]} />;
}
