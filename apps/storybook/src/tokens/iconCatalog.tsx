// The icon inventory the « Tokens/Icons » page shows. Whatever the site already keeps in a table —
// the facet signs, the aisles, the drawn signs, the place outlines — is read from that table, so the
// page can't drift from the site; the rest (the screens' own icons, the Lucide picks, the inline
// copies in packages/ui) is listed here by hand.
import type { ReactNode } from "react";
import {
  IconAdjustmentsHorizontal,
  IconArrowBackUp,
  IconBook,
  IconVersions,
  IconArrowDown,
  IconArrowRight,
  IconArrowsLeftRight,
  IconArrowUpRight,
  IconBasket,
  IconCake,
  IconCheck,
  IconChefHat,
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconChevronUp,
  IconClock,
  IconCooker,
  IconDoorEnter,
  IconDots,
  IconExternalLink,
  IconEye,
  IconEyeOff,
  IconFlag,
  IconGripVertical,
  IconInfoCircle,
  IconLayoutSidebarLeftCollapse,
  IconLayoutSidebarLeftExpand,
  IconLeaf,
  IconListCheck,
  IconLogout,
  IconMenu2,
  IconMoon,
  IconNotes,
  IconNut,
  IconPencil,
  IconPlayerPause,
  IconPlayerPlay,
  IconPlayerStop,
  IconPlus,
  IconRotate,
  IconRoute,
  IconRubberStamp,
  IconSalad,
  IconSearch,
  IconShoppingBag,
  IconSlice,
  IconSoup,
  IconStopwatch,
  IconSun,
  IconWheat,
  IconWorld,
  IconX,
} from "@tabler/icons-react";
import {
  Bean,
  CakeSlice,
  CookingPot,
  Croissant,
  LeafyGreen,
  Nut,
  Salad,
  Shrimp,
  ShoppingBasket,
  Soup,
  Vegan,
  Wheat,
} from "lucide-react";
import {
  aisleLabel,
  COUNTRY_OUTLINES,
  ShelfSign,
  WORLD_ZONES,
  zoneLabel,
} from "@atlas-gourmand/ui";
import { AISLE_ICONS, Icon, type IconComponent } from "../icons";
import { contentOf } from "../site/content";
import {
  DrawnSign,
  FACET_SIGNS,
  PlaceOutline,
  renderSign,
  SENSE_SIGNS,
  SIGNS,
  type FacetSign,
} from "../site/facetIcons";
import { DRAWN_SIGNS, type DrawnSignName } from "../site/facetSigns";
import { placeLabel } from "../site/searchModel";

/** One icon of the inventory. */
export interface IconEntry {
  /** The icon, drawn at its real size */
  node: ReactNode;
  /** What the code calls it — an import name, a drawn sign's key, a place code */
  name: string;
  /** What it signals on the site, in the site's French */
  usage: string;
  /** What a click copies */
  snippet: string;
  /** Under the usage: Tabler's closest drawing for a Lucide pick */
  aside?: ReactNode;
}

export interface IconGroup {
  title: string;
  note?: string;
  entries: IconEntry[];
}

/** An icon component's import name — both sets set it as `displayName`. */
const nameOf = (icon: IconComponent) =>
  (icon as unknown as { displayName?: string }).displayName ?? "Icon";

const setOf = (icon: IconComponent): "tabler" | "lucide" =>
  nameOf(icon).startsWith("Icon") ? "tabler" : "lucide";

/** An icon of either set, through the `Icon` wrapper. */
const icon = (I: IconComponent, usage: string): IconEntry => ({
  node: <Icon icon={I} />,
  name: nameOf(I),
  usage,
  snippet: `<Icon icon={${nameOf(I)}} />`,
});

/* ----- Labels, read from the search ----- */

/** The page speaks the site's French: the content as the French pages read it. */
const FR = contentOf("fr");

const LISTS = FR.search.values as unknown as Record<
  string,
  ReadonlyArray<readonly [string, string]>
>;

/** A facet value's French label: `diet:no-gluten` → « Sans gluten ». */
function facetLabel(key: string): string {
  const [facet, value] = key.split(":");
  if (key === "season:now") return FR.search.now.label;
  for (const list of facet === "diet" ? [LISTS.diet, LISTS.allergy] : [LISTS[facet] ?? []]) {
    const hit = list.find(([v]) => v === value);
    if (hit) return hit[1];
  }
  return value;
}

const panelOf = (key: string) => {
  const facet = key.split(":")[0];
  return FR.search.panels.find(([id]) => id === facet)?.[1] ?? facet;
};

const join = (labels: string[]) => [...new Set(labels)].join(" · ");

/* ----- Tabler, by where the site uses it ----- */

const facetEntries = (keep: (s: FacetSign) => boolean) =>
  Object.entries(FACET_SIGNS).filter(([, s]) => keep(s));

/** The Tabler signs of the search's facet values, one group per panel. */
const facetTablerGroups: IconGroup[] = FR.search.panels.flatMap(([, title]) => {
  const entries = facetEntries((s) => s.kind === "icon" && setOf(s.icon) === "tabler")
    .filter(([key]) => panelOf(key) === title)
    .map(([key, s]) => icon((s as { icon: IconComponent }).icon, facetLabel(key)));
  return entries.length ? [{ title: `Recherche — ${title}`, entries }] : [];
});

export const TABLER_GROUPS: IconGroup[] = [
  {
    title: "En-tête et navigation",
    entries: [
      icon(IconMenu2, "Menu"),
      icon(IconX, "Fermer le menu"),
      icon(IconSearch, "Rechercher"),
      icon(IconAdjustmentsHorizontal, "Recherche avancée"),
      icon(IconWorld, "Tous · Revenir au monde"),
    ],
  },
  {
    title: "Page recette",
    entries: [
      icon(IconClock, "Temps de la recette"),
      icon(IconChefHat, "Je cuisine"),
      icon(IconPencil, "Le carnet de route"),
      icon(IconRubberStamp, "Tamponner ton carnet"),
      icon(IconVersions, "La famille d'une recette · Ses déclinaisons repliées"),
    ],
  },
  {
    title: "Alternatives d'un ingrédient",
    note: "The sign before an option under an ingredient line; a diet's option takes the diet's own sign (the struck fish for « Sans poisson »).",
    entries: [
      icon(SENSE_SIGNS.choice, "Ou"),
      icon(SENSE_SIGNS.fallback, "À défaut"),
      icon(SENSE_SIGNS.taste, "Plus doux · Plus fort"),
      icon(IconBook, "La recette"),
    ],
  },
  {
    title: "Mode cuisine",
    entries: [
      icon(IconCheck, "Prêt · C'est fait"),
      icon(IconChevronDown, "Déplier une étape · Fermer les ingrédients"),
      icon(IconChevronUp, "Ouvrir les ingrédients"),
      icon(IconStopwatch, "Lancer le minuteur · Minuteurs"),
      icon(IconListCheck, "Ingrédients"),
      icon(IconLayoutSidebarLeftCollapse, "Replier les ingrédients"),
      icon(IconLayoutSidebarLeftExpand, "Déplier les ingrédients"),
      icon(IconSun, "Écran allumé"),
      icon(IconMoon, "Veille auto"),
      icon(IconDots, "Plus d'options"),
      icon(IconRotate, "Recommencer la recette"),
      icon(IconLogout, "Quitter le mode cuisine"),
    ],
  },
  {
    title: "L'encyclopédie",
    entries: [
      icon(IconPencil, "La note de l'explorateur"),
      icon(IconArrowRight, "Voir les N recettes"),
      icon(IconArrowDown, "Aller à une famille de gestes"),
      icon(IconPlus, "Ajouter à ta liste"),
      icon(IconExternalLink, "Lien d'un partenaire"),
    ],
  },
  {
    title: "Courses",
    entries: [icon(IconRoute, "Ranger mes rayons"), icon(IconCheck, "Terminé")],
  },
  {
    title: "Rayons",
    note: "The sign in each stop of the route; the salt shaker, the squeeze bottle and the world zones are drawn.",
    entries: [
      ...Object.entries(AISLE_ICONS).map(([aisle, I]) =>
        icon(I, aisleLabel(aisle as keyof typeof AISLE_ICONS, "fr")),
      ),
      icon(IconShoppingBag, "Autres"),
    ],
  },
  {
    title: "Recherche — tris et repères",
    entries: [
      icon(SIGNS.relevance, "Pertinence"),
      icon(SIGNS.total, "Au total · Rapidité"),
      icon(SIGNS.ease, "Facilité"),
      icon(SIGNS.cost, "Coût · Budget"),
      icon(SIGNS.heat, "Piquant"),
      icon(SIGNS.discovery, "Découverte"),
      icon(SIGNS.filters, "Filtres"),
    ],
  },
  ...facetTablerGroups,
];

/* ----- Lucide, picked by name ----- */

/**
 * What Tabler offers for a Lucide pick: its own drawing of the same thing, nothing, or a false
 * friend — an icon whose name matches but whose drawing is something else (`IconNut` is a nut of
 * nuts and bolts, `IconCooker` a rice cooker).
 */
type Counterpart = IconComponent | null | { falseFriend: IconComponent; says: string };

/**
 * The Lucide icons the user picked by name, each beside Tabler's closest drawing — or none, where
 * Tabler has no such thing. The page's only hand-kept list of Lucide: a new pick goes here too.
 */
const LUCIDE_PICKS: Array<[IconComponent, string, Counterpart]> = [
  [ShoppingBasket, "Le panier", IconBasket],
  [Soup, "Soupe", IconSoup],
  [Salad, "Salade", IconSalad],
  [CakeSlice, "Dessert", IconCake],
  [Croissant, "Petit-déjeuner", null],
  [Wheat, "Accompagnement · Sans gluten", IconWheat],
  [LeafyGreen, "Végétarien", IconLeaf],
  [Vegan, "Végan", null],
  [Nut, "Sans fruits à coque", { falseFriend: IconNut, says: "un écrou" }],
  [Shrimp, "Fruits de mer · Sans crustacés", null],
  [Bean, "Légumineuses · Sans soja", null],
  [CookingPot, "Mijoté · Aux fourneaux", { falseFriend: IconCooker, says: "un cuiseur à riz" }],
];

export const LUCIDE_GROUPS: IconGroup[] = [
  {
    title: "Lucide",
    entries: LUCIDE_PICKS.map(([I, usage, tabler]) => ({
      ...icon(I, usage),
      aside:
        tabler === null ? (
          <span>Tabler n'en a pas</span>
        ) : "falseFriend" in tabler ? (
          <>
            <span>Tabler n'en a pas —</span>
            <Icon icon={tabler.falseFriend} size={16} />
            <code>{nameOf(tabler.falseFriend)}</code>
            <span>est {tabler.says}</span>
          </>
        ) : (
          <>
            <span>Tabler :</span>
            <Icon icon={tabler} size={16} />
            <code>{nameOf(tabler)}</code>
          </>
        ),
    })),
  },
];

/* ----- Drawn ----- */

/** Every facet value a drawn sign stands for, struck or not. */
function drawnUsage(name: DrawnSignName): string {
  const uses = (s: FacetSign): boolean =>
    s.kind === "drawn" ? s.name === name : s.kind === "off" && uses(s.base);
  return join(facetEntries(uses).map(([key]) => facetLabel(key)));
}

const drawn = (name: DrawnSignName): IconEntry => ({
  node: <DrawnSign name={name} />,
  name,
  usage: drawnUsage(name),
  snippet: `<DrawnSign name="${name}" />`,
});

const shelf = (sign: Parameters<typeof ShelfSign>[0]["sign"], usage: string): IconEntry => ({
  node: <ShelfSign sign={sign} />,
  name: sign,
  usage,
  snippet: `<ShelfSign sign="${sign}" />`,
});

export const DRAWN_GROUPS: IconGroup[] = [
  {
    title: "Facettes de la recherche",
    entries: (Object.keys(DRAWN_SIGNS) as DrawnSignName[]).filter((n) => n !== "mortar").map(drawn),
  },
  {
    title: "Peek",
    note: "The mortar and pestle Peek puts beside a preparation — the « Préparation » facet takes the same drawing.",
    entries: [{ ...drawn("mortar"), usage: "Une préparation · Préparation" }],
  },
  {
    title: "Rayons (ShelfSign)",
    note: "A world grocery's aisles take their zone's outline, below.",
    entries: [
      shelf("salt-shaker", aisleLabel("spices", "fr")),
      shelf("ketchup-bottle", aisleLabel("sauces", "fr")),
    ],
  },
  {
    title: "Zones culinaires",
    note: "One outline per zone (ZONE_OUTLINES, in packages/ui): a world grocery's aisle, the first level of the « Pays et région » tree, the passport's filters.",
    entries: WORLD_ZONES.map((z) => shelf(z, zoneLabel(z, "fr"))),
  },
  {
    title: "Pays",
    note: "Each recipe country's outline (COUNTRY_OUTLINES): the tree's countries, and a place's tag.",
    entries: Object.keys(COUNTRY_OUTLINES).map((id) => ({
      node: <PlaceOutline id={id} />,
      name: id,
      usage: placeLabel(`k:${id}`, FR),
      snippet: `<PlaceOutline id="${id}" />`,
    })),
  },
];

/* ----- « Sans … » ----- */

function signName(s: FacetSign): string {
  return s.kind === "icon" ? nameOf(s.icon) : s.kind === "drawn" ? s.name : signName(s.base);
}

function signSnippet(s: FacetSign): string {
  return s.kind === "icon"
    ? `<Icon icon={${nameOf(s.icon)}} style={{ width: 24, height: 24 }} />`
    : s.kind === "drawn"
      ? `<DrawnSign name="${s.name}" />`
      : `<OffSign>${signSnippet(s.base)}</OffSign>`;
}

export const OFF_GROUPS: IconGroup[] = [
  {
    title: "Sans …",
    entries: facetEntries((s) => s.kind === "off").map(([key, s]) => ({
      node: renderSign(s),
      name: `off · ${signName(s)}`,
      usage: facetLabel(key),
      snippet: signSnippet(s),
    })),
  },
];

/* ----- Inline copies in packages/ui ----- */

const copy = (I: IconComponent, components: string): IconEntry => ({
  node: <Icon icon={I} />,
  name: nameOf(I),
  usage: components,
  snippet: nameOf(I),
});

export const COPY_GROUPS: IconGroup[] = [
  {
    title: "Copies en ligne",
    entries: [
      copy(IconCheck, "Checkbox, FacetOptions, SortMenu, AisleArranger"),
      copy(
        IconX,
        "ShoppingList, BasketDrawer, TimerDial, ActiveFilters, TermFacet, IngredientList",
      ),
      copy(IconPlus, "IngredientList"),
      copy(IconChevronLeft, "Carousel"),
      copy(IconChevronRight, "Carousel, FacetTree, AisleArranger"),
      copy(IconChevronDown, "IngredientList, FacetPanel, SortMenu, AisleRoute, AisleArranger"),
      copy(IconChevronUp, "AisleArranger"),
      copy(IconArrowRight, "BasketDrawer, Peek, SearchSuggestions"),
      copy(IconArrowUpRight, "ShoppingList"),
      copy(IconArrowsLeftRight, "UnitConverter, AisleArranger"),
      copy(IconArrowBackUp, "AisleArranger"),
      copy(IconGripVertical, "AisleArranger"),
      copy(IconEye, "AisleArranger"),
      copy(IconEyeOff, "AisleArranger"),
      copy(IconDoorEnter, "AisleRoute"),
      copy(IconFlag, "AisleRoute"),
      copy(ShoppingBasket, "AisleRoute (Lucide, like the header's)"),
      copy(IconPlayerPause, "CookTimer"),
      copy(IconPlayerPlay, "CookTimer"),
      copy(IconRotate, "CookTimer"),
      copy(IconStopwatch, "CookTimer"),
      copy(IconPlayerStop, "CookTimer"),
      copy(IconNotes, "Peek"),
      copy(IconSlice, "Peek"),
      copy(IconInfoCircle, "InfoTip"),
      copy(IconSearch, "SearchSuggestions, TermFacet"),
      copy(IconAdjustmentsHorizontal, "SearchSuggestions"),
    ],
  },
];

/** How many distinct icons a set of groups holds. */
export const countIcons = (groups: IconGroup[]) =>
  new Set(groups.flatMap((g) => g.entries.map((e) => e.name))).size;
