import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  addToBasket,
  AisleRoute,
  AISLES,
  DEMO_PANTRY,
  storeLayout,
  type Ingredient,
  type StoreLayout,
} from "@atlas-gourmand/ui";
import { shelfIcon } from "../icons";

const opts = { pantry: DEMO_PANTRY };

/** The phở for 4 and a few basics: produce, meat, dairy, spices and the world aisle. */
const LIST: Ingredient[] = [
  { ref: "onion", qty: 2 },
  { ref: "ginger", qty: 60, unit: "g" },
  { ref: "cilantro", qty: 0.5, unit: "bunch" },
  { ref: "thai-basil", qty: 0.5, unit: "bunch" },
  { ref: "lime", qty: 2 },
  { ref: "birds-eye-chili", qty: 4 },
  { ref: "marrow-bone", qty: 1500, unit: "g" },
  { ref: "beef-shank", qty: 300, unit: "g", note: "le plus maigre" },
  { ref: "egg", qty: 6 },
  { ref: "butter", qty: 250, unit: "g" },
  { ref: "star-anise", qty: 3 },
  { ref: "cinnamon-stick", qty: 1 },
  { ref: "fish-sauce", qty: 3, unit: "tbsp" },
  { ref: "banh-pho-noodles", qty: 400, unit: "g" },
  { ref: "hoisin-sauce", qty: 2, unit: "tbsp" },
  { ref: "sriracha", qty: 1, unit: "tbsp" },
  { ref: "water", qty: 2000, unit: "ml" },
];
const BASKET = addToBasket([], LIST, opts);

const SUPERMARKET = storeLayout({ id: "supermarket", name: "Mon supermarché", kind: "classic" });
const STALLS = ["bakery", "produce", "dairy", "seafood", "meat"] as const;
const MARKET = storeLayout({
  id: "market",
  name: "Le marché du samedi",
  kind: "classic",
  order: [...STALLS],
  hidden: AISLES.filter((a) => !(STALLS as readonly string[]).includes(a)),
});
const ASIAN = storeLayout({
  id: "asian-grocery",
  name: "L'épicerie asiatique",
  kind: "world",
  order: ["produce", "southeast-asia", "east-asia", "south-asia", "frozen"],
  hidden: [...AISLES].filter((a) => a !== "world" && a !== "produce" && a !== "frozen"),
  moves: { "thai-basil": "produce", "birds-eye-chili": "produce" },
});

function Demo({ layout, start = [] }: { layout: StoreLayout; start?: string[] }) {
  const [checked, setChecked] = useState(start);
  return (
    <AisleRoute
      items={BASKET}
      layout={layout}
      checked={checked}
      onChange={setChecked}
      icon={shelfIcon}
    />
  );
}

const meta: Meta<typeof AisleRoute> = {
  title: "Explore/AisleRoute",
  component: AisleRoute,
  parameters: {
    docs: {
      description: {
        component:
          "The shopping list walked through a store: one stop per aisle that has something on the list, from " +
          "the door to the back, in the order the visitor gave **that** store (`StoreLayout`, arranged with " +
          "`AisleArranger`). The shopping page shows it; the basket's drawer stays a flat `ShoppingList`.\n\n" +
          "**The route.** A dotted pen line runs down the margin from an open door to a flag, through a circle " +
          "per stop that carries the aisle's sign (`icon` — Tabler where it has one, `ShelfSign` for the salt " +
          "shaker, the squeeze bottle and the world zones' outlines). Only aisles with something to take are " +
          "stops: an empty aisle doesn't break the route. What the store doesn't have comes after the flag, " +
          "off the route, under « Autres ».\n\n" +
          "**Aisles.** Fixed by the site (`AISLES`): a French supermarket's, in its usual order — produce by the " +
          "door, frozen food last. A supermarket keeps the world in one aisle, « produits du monde », with a " +
          'small heading per zone; a world grocery (`kind: "world"`) gives each zone its own aisle, and a ' +
          "foodstuff with a zone goes there — star anise is with the spices at the supermarket, in « Asie de " +
          "l'Est » at the Asian grocery. Their names are the page's language's (`shelfLabel(stand, locale)`: " +
          "« Fruits et légumes », “Produce”), the French supermarket's aisles translated.\n\n" +
          "**Checking.** A checked line stays in its aisle, in that aisle's own « Déjà pris », folded the first " +
          "time it appears, then the visitor's. Once everything on an aisle is checked, the aisle folds itself " +
          "and its « Déjà pris » opens for good; a line unchecked there — or in the drawer — opens it again. " +
          "Each aisle folds from its title.\n\n" +
          "**Held by the parent.** `checked` and `onChange`, like the drawer's: it is the same basket.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 560 }}>
        <Story />
      </div>
    ),
  ],
  args: { items: BASKET, layout: SUPERMARKET, checked: [], onChange: () => {} },
};
export default meta;
type Story = StoryObj<typeof AisleRoute>;

export const Supermarket: Story = {
  name: "In a supermarket",
  render: () => <Demo layout={SUPERMARKET} />,
};

export const Taken: Story = {
  name: "A few things already taken",
  parameters: {
    docs: {
      description: {
        story:
          "The onions and the eggs are in the trolley: each waits in its aisle's « Déjà pris », folded. Check " +
          "the two meats: the aisle folds itself, and opened again, its « Déjà pris » is open for good.",
      },
    },
  },
  render: () => <Demo layout={SUPERMARKET} start={["onion", "egg"]} />,
};

export const Market: Story = {
  name: "At the market",
  parameters: {
    docs: {
      description: {
        story:
          "Five stalls, in the order they stand along the street: bakery, produce, dairy, fish, butcher. The " +
          "spices, the sauces and the world aisle aren't sold here: they come after the flag, under « Autres ».",
      },
    },
  },
  render: () => <Demo layout={MARKET} />,
};

export const WorldGrocery: Story = {
  name: "In a world grocery",
  parameters: {
    docs: {
      description: {
        story:
          "The Asian grocery files the world by zone: « Asie du Sud-Est », « Asie de l'Est » are aisles of their " +
          "own, each with its outline. Its produce aisle is shown, and the visitor filed the Thai basil and the " +
          "chilies there, with the fresh herbs. What it doesn't sell goes to « Autres ».",
      },
    },
  },
  render: () => <Demo layout={ASIAN} />,
};

export const Empty: Story = {
  name: "Empty list",
  render: () => <AisleRoute items={[]} layout={SUPERMARKET} checked={[]} onChange={() => {}} />,
};
