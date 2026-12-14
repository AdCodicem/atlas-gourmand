import { useId, type ReactNode } from "react";
import {
  IconAdjustmentsHorizontal,
  IconArmchair,
  IconArrowsExchange,
  IconBook,
  IconLifebuoy,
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
  IconMushroom,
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
import {
  COUNTRY_OUTLINES,
  ZONE_OUTLINES,
  type AlternativeSense,
  type IngredientAlternative,
  type TagInk,
  type WorldZone,
} from "@atlas-gourmand/ui";
import { DRAWN_SIGNS, type DrawnSignName } from "./facetSigns";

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

/**
 * A place's outline — a world zone (`southeast-asia`) or a country (`VN`) — read from the package's
 * one table of place signs, the one `ShelfSign` draws the aisles' zones from.
 */
export function PlaceOutline({ id }: { id: string }) {
  const d = id in ZONE_OUTLINES ? ZONE_OUTLINES[id as WorldZone] : COUNTRY_OUTLINES[id];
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

/**
 * What a facet value's sign is made of: an icon of either set, a drawn sign, or one of them struck
 * through. Kept as data so the icons page can tell the sets apart; `renderSign` draws it.
 */
export type FacetSign =
  | { kind: "icon"; icon: IconComponent }
  | { kind: "drawn"; name: DrawnSignName }
  | { kind: "off"; base: FacetSign };

const i = (icon: IconComponent): FacetSign => ({ kind: "icon", icon });
const d = (name: DrawnSignName): FacetSign => ({ kind: "drawn", name });
const off = (base: FacetSign): FacetSign => ({ kind: "off", base });

/** Draws a sign. An icon nested in a struck one keeps the 24 grid, whatever size its host gives svgs. */
export function renderSign(sign: FacetSign, nested = false): ReactNode {
  switch (sign.kind) {
    case "icon":
      return <Icon icon={sign.icon} style={nested ? { width: 24, height: 24 } : undefined} />;
    case "drawn":
      return <DrawnSign name={sign.name} />;
    case "off":
      return <OffSign>{renderSign(sign.base, true)}</OffSign>;
  }
}

/** One sign per facet value, keyed `facet:value`. */
export const FACET_SIGNS: Record<string, FacetSign> = {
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
  "course:preparation": d("mortar"),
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
  "protein:poultry": d("hen"),
  "protein:pork": i(IconPig),
  "protein:beef": d("cow"),
  "protein:lamb": d("sheep"),
  "protein:fish": i(IconFish),
  "protein:seafood": i(Shrimp),
  "protein:egg": i(IconEgg),
  "protein:cheese": i(IconCheese),
  "protein:legumes": i(Bean),
  "protein:vegetables": i(IconCarrot),
  // Régime et allergies
  "diet:vegetarian": i(LeafyGreen),
  "diet:vegan": i(Vegan),
  "diet:no-gluten": off(i(Wheat)),
  "diet:no-milk": off(i(IconMilk)),
  "diet:no-pork": off(i(IconPig)),
  "diet:no-nuts": off(i(Nut)),
  "diet:no-peanut": off(d("peanut")),
  "diet:no-egg": off(i(IconEgg)),
  "diet:no-fish": off(i(IconFish)),
  "diet:no-shellfish": off(i(Shrimp)),
  "diet:no-soy": off(i(Bean)),
  "diet:no-sesame": off(d("sesame")),
  "diet:no-celery": off(d("celery")),
  // The profile's regimes and « sans » beyond the search's — keyed like the diets, so a recipe's
  // diet note and the profile's chips read the same sign
  "diet:omnivore": i(IconToolsKitchen2),
  "diet:pescatarian": i(IconFish),
  "diet:no-red-meat": off(d("cow")),
  "diet:no-poultry": off(d("hen")),
  "diet:no-offal": off(d("kidney")),
  "diet:no-alcohol": off(i(IconGlassCocktail)),
  "diet:no-seafood": off(i(Shrimp)),
  "diet:no-alliums": off(d("garlic")),
  "diet:no-coriander": off(d("coriander")),
  "diet:no-mushroom": off(i(IconMushroom)),
  "diet:no-molluscs": off(d("scallop")),
  "diet:no-mustard": off(d("mustard")),
  "diet:no-lupin": off(d("lupin")),
  "diet:no-sulphites": off(i(IconGlassFull)),
  // Cuisson
  "cooking:raw": i(IconFlameOff),
  "cooking:simmered": i(CookingPot),
  "cooking:baked": d("oven"),
  "cooking:grilled": i(IconGrill),
  "cooking:sauteed": i(IconFlame),
  "cooking:fried": i(IconEggFried),
  "cooking:steamed": d("steamer"),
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
  "occasion:picnic": d("picnic"),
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

/** The facet signs, drawn. */
export const FACET_ICONS: Record<string, ReactNode> = Object.fromEntries(
  Object.entries(FACET_SIGNS).map(([key, sign]) => [key, renderSign(sign)]),
);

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

/**
 * A « sans » sign, struck or not: the profile writes what the reader still eats with its sign
 * whole (« Viande rouge », in green) and what they avoid struck through (in red).
 */
export function avoidSign(key: string, struck: boolean): ReactNode {
  const sign = FACET_SIGNS[key];
  if (!sign) return tagSign(key);
  return !struck && sign.kind === "off" ? renderSign(sign.base) : FACET_ICONS[key];
}

/**
 * The sign a `Tag` carries — every tag has one: the sign of the notion it names, read from the
 * search, so a notion keeps one sign across the site. `key` is a facet value (`occasion:comfort`),
 * a place of the « Pays et région » tree (`z:east-asia`, `k:VN`) or one of `SIGNS` (`heat`, `ease`).
 */
export function tagSign(key: string): ReactNode {
  if (key in FACET_ICONS) return FACET_ICONS[key];
  if (key.startsWith("z:") || key.startsWith("k:")) return <PlaceOutline id={key.slice(2)} />;
  if (key in SIGNS) return <Icon icon={SIGNS[key as keyof typeof SIGNS]} />;
  throw new Error(`tagSign: no sign for « ${key} »`);
}

/**
 * A card's tags as the content carries them — each its sign by key (« occasion:comfort ») — with
 * their signs drawn: what a `RecipeCard` takes.
 */
export function signedTags(
  tags: ReadonlyArray<{ label: string; ink?: TagInk; sign: string }>,
): Array<{ label: string; ink?: TagInk; icon: ReactNode }> {
  return tags.map(({ label, ink, sign }) => ({ label, ink, icon: tagSign(sign) }));
}

/**
 * The sign written before an alternative under an ingredient line, by why it is offered: two
 * arrows for « Ou », a lifebuoy for « À défaut », the sliders for « Selon ton goût », and for a
 * diet the very sign the search gives it (the fish struck through for « Sans poisson »). The
 * recipe's own, once an alternative has taken its place, gets the open book of the journal.
 */
export function optionSign(alt: IngredientAlternative | null): ReactNode {
  if (!alt) return <Icon icon={IconBook} />;
  const sense = alt.sense ?? "choice";
  if (sense === "diet" && alt.diet && `diet:${alt.diet}` in FACET_ICONS)
    return FACET_ICONS[`diet:${alt.diet}`];
  return <Icon icon={SENSE_SIGNS[sense]} />;
}

/** The sign of each sense, when no diet lends its own. */
export const SENSE_SIGNS = {
  choice: IconArrowsExchange,
  fallback: IconLifebuoy,
  diet: IconArrowsExchange,
  taste: IconAdjustmentsHorizontal,
} satisfies Record<AlternativeSense, IconComponent>;
