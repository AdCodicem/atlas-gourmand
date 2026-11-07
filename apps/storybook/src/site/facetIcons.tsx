import { useId, type ReactNode } from "react";
import {
  IconAdjustmentsHorizontal,
  IconArmchair,
  IconArrowsJoin,
  IconBook2,
  IconBuildingStore,
  IconBurger,
  IconCalendar,
  IconCalendarWeek,
  IconCarrot,
  IconCheese,
  IconChefHat,
  IconClock,
  IconClockBolt,
  IconCoinEuro,
  IconCompass,
  IconConfetti,
  IconDroplets,
  IconEgg,
  IconEggFried,
  IconFish,
  IconFlame,
  IconFlameOff,
  IconFlower,
  IconFridge,
  IconGlassCocktail,
  IconGlassFull,
  IconGrill,
  IconHomeHeart,
  IconLeaf,
  IconMapPinHeart,
  IconMilk,
  IconMoon,
  IconNotebook,
  IconPig,
  IconRubberStamp,
  IconSnowflake,
  IconStar,
  IconSun,
  IconSunrise,
  IconTarget,
  IconTemperatureSnow,
  IconToolsKitchen2,
  IconToolsKitchen3,
  IconUsers,
  IconWand,
} from "@tabler/icons-react";
// The Lucide signs the user picked over Tabler's, one by one, on the search mockup.
import {
  Bean,
  CakeSlice,
  CookingPot,
  Croissant,
  LeafyGreen,
  Nut,
  Salad,
  Shrimp,
  Soup,
  Vegan,
  Wheat,
} from "lucide-react";
import { Icon, type IconComponent } from "../icons";
import { DRAWN_SIGNS, PLACE_OUTLINES, type DrawnSignName } from "./facetSigns";

/** A sign the facets draw themselves — neither Tabler nor Lucide has it. */
export function DrawnSign({ name }: { name: DrawnSignName }) {
  return <Pen paths={DRAWN_SIGNS[name]} />;
}

/** Path data drawn at the pen line, on the 24 grid. */
function Pen({ paths }: { paths: readonly string[] }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={24}
      height={24}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/** A country's or a continent's outline, for the « Pays et région » tree. */
export function PlaceOutline({ id }: { id: string }) {
  const d = PLACE_OUTLINES[id];
  return d ? <Pen paths={[d]} /> : null;
}

/**
 * « Sans … »: the thing itself, struck through — one slash cut into the sign, with a gap on one
 * side like Tabler's own « -off » icons.
 */
export function OffSign({ children }: { children: ReactNode }) {
  const mask = `off${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <svg
      viewBox="0 0 24 24"
      width={24}
      height={24}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <defs>
        <mask id={mask}>
          <rect width="24" height="24" fill="white" stroke="none" />
          <path d="M0 0L24 24L25.8 22.2L1.8 -1.8Z" fill="black" stroke="none" />
        </mask>
      </defs>
      <g mask={`url(#${mask})`}>{children}</g>
      <path d="M3 3l18 18" />
    </svg>
  );
}

/** An icon nested in a drawn sign keeps the 24 grid, whatever size its host gives svgs. */
const nested = (icon: IconComponent) => <Icon icon={icon} style={{ width: 24, height: 24 }} />;
const off = (base: ReactNode) => <OffSign>{base}</OffSign>;
const i = (icon: IconComponent) => <Icon icon={icon} />;

/** One sign per facet value, keyed `facet:value`. */
export const FACET_ICONS: Record<string, ReactNode> = {
  // Au menu
  "course:starter": i(IconToolsKitchen3),
  "course:main": i(IconToolsKitchen2),
  "course:side": i(Wheat),
  "course:soup": i(Soup),
  "course:salad": i(Salad),
  "course:dessert": i(CakeSlice),
  "course:snack": i(IconBurger),
  "course:breakfast": i(Croissant),
  "course:drink": i(IconGlassFull),
  // the preparation's sign is the journal's mortar and pestle, as Peek draws it
  "course:preparation": (
    <Pen
      paths={[
        "M3 11h18",
        "M5 11a7 7 0 0 0 14 0",
        "M10 17.7 9 21h6l-1-3.3",
        "M19.36 4.69 15.92 9.6a2 2 0 0 1-3.28-2.29l3.44-4.91a2 2 0 0 1 3.28 2.29Z",
      ]}
    />
  ),
  // Esprit
  "spirit:traditional": i(IconBook2),
  "spirit:revisited": i(IconWand),
  "spirit:fusion": i(IconArrowsJoin),
  "spirit:family": i(IconHomeHeart),
  "spirit:local": i(IconMapPinHeart),
  "spirit:express": i(IconClockBolt),
  "spirit:chef": i(IconStar),
  "spirit:street": i(IconBuildingStore),
  "spirit:festive": i(IconConfetti),
  // Protéine principale
  "protein:poultry": <DrawnSign name="hen" />,
  "protein:pork": i(IconPig),
  "protein:beef": <DrawnSign name="cow" />,
  "protein:lamb": <DrawnSign name="sheep" />,
  "protein:fish": i(IconFish),
  "protein:seafood": i(Shrimp),
  "protein:egg": i(IconEgg),
  "protein:cheese": i(IconCheese),
  "protein:legumes": i(Bean),
  "protein:vegetables": i(IconCarrot),
  // Régime et allergies
  "diet:vegetarian": i(LeafyGreen),
  "diet:vegan": i(Vegan),
  "diet:no-gluten": off(nested(Wheat)),
  "diet:no-milk": off(nested(IconMilk)),
  "diet:no-pork": off(nested(IconPig)),
  "diet:no-nuts": off(nested(Nut)),
  "diet:no-peanut": off(<DrawnSign name="peanut" />),
  "diet:no-egg": off(nested(IconEgg)),
  "diet:no-fish": off(nested(IconFish)),
  "diet:no-shellfish": off(nested(Shrimp)),
  "diet:no-soy": off(nested(Bean)),
  "diet:no-sesame": off(<DrawnSign name="sesame" />),
  "diet:no-celery": off(<DrawnSign name="celery" />),
  // Cuisson
  "cooking:raw": i(IconFlameOff),
  "cooking:simmered": i(CookingPot),
  "cooking:baked": <DrawnSign name="oven" />,
  "cooking:grilled": i(IconGrill),
  "cooking:sauteed": i(IconFlame),
  "cooking:fried": i(IconEggFried),
  "cooking:steamed": <DrawnSign name="steamer" />,
  "cooking:boiled": i(IconDroplets),
  // Saison
  "season:now": i(IconCalendar),
  "season:spring": i(IconFlower),
  "season:summer": i(IconSun),
  "season:autumn": i(IconLeaf),
  "season:winter": i(IconSnowflake),
  // Occasion
  "occasion:weeknight": i(IconMoon),
  "occasion:comfort": i(IconArmchair),
  "occasion:aperitif": i(IconGlassCocktail),
  "occasion:sharing": i(IconUsers),
  "occasion:picnic": <DrawnSign name="picnic" />,
  // À l'avance
  "ahead:better-next-day": i(IconSunrise),
  "ahead:keeps": i(IconFridge),
  "ahead:freezes": i(IconTemperatureSnow),
  "ahead:batch": i(IconCalendarWeek),
  // Ton carnet
  "journal:todo": i(IconNotebook),
  "journal:done": i(IconRubberStamp),
  "journal:new": i(IconCompass),
};

/** The same sign, `n` times — coins for a cost, flames for the heat, hats for the ease. */
export function repeat(icon: IconComponent, n: number, size = 15): ReactNode {
  return Array.from({ length: n }, (_, k) => <Icon key={k} icon={icon} size={size} />);
}

export const SIGNS = {
  total: IconClock,
  active: CookingPot,
  cost: IconCoinEuro,
  heat: IconFlame,
  ease: IconChefHat,
  filters: IconAdjustmentsHorizontal,
  relevance: IconTarget,
  discovery: IconCompass,
} satisfies Record<string, IconComponent>;
