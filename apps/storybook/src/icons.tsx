import type { ReactNode, SVGProps } from "react";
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
  type Icon as TablerIcon,
} from "@tabler/icons-react";
import type { LucideIcon } from "lucide-react";
import { isZone, ShelfSign, type Aisle, type Stand } from "@atlas-gourmand/ui";

/** What both icon sets accept: SVG attributes plus a `size`. */
export type IconProps = Omit<SVGProps<SVGSVGElement>, "ref" | "stroke"> & {
  size?: number | string;
  stroke?: number | string;
};

/** A Tabler icon — the default set — or one of the few Lucide icons kept by choice. */
export type IconComponent = TablerIcon | LucideIcon;

/**
 * An icon drawn with the brand's "pen" line (stroke 1.75, never an emoji). Tabler by default;
 * the Lucide icons kept on purpose go through here too — both sets read `strokeWidth`.
 */
export function Icon({ icon: I, ...props }: { icon: IconComponent } & IconProps) {
  const Drawn = I as (p: IconProps) => ReactNode;
  return <Drawn strokeWidth={1.75} aria-hidden {...props} />;
}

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
