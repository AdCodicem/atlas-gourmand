import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
  addToBasket,
  AisleArranger,
  AISLES,
  DEMO_PANTRY,
  storeLayout,
  type Ingredient,
  type StoreLayout,
} from "@atlas-gourmand/ui";
import { shelfIcon } from "../icons";

const opts = { pantry: DEMO_PANTRY };

const LIST: Ingredient[] = [
  { ref: "onion", qty: 2 },
  { ref: "ginger", qty: 60, unit: "g" },
  { ref: "thai-basil", qty: 0.5, unit: "bunch" },
  { ref: "lime", qty: 2 },
  { ref: "marrow-bone", qty: 1500, unit: "g" },
  { ref: "beef-shank", qty: 300, unit: "g" },
  { ref: "egg", qty: 6 },
  { ref: "star-anise", qty: 3 },
  { ref: "fish-sauce", qty: 3, unit: "tbsp" },
  { ref: "banh-pho-noodles", qty: 400, unit: "g" },
  { ref: "hoisin-sauce", qty: 2, unit: "tbsp" },
  { ref: "sriracha", qty: 1, unit: "tbsp" },
];
const BASKET = addToBasket([], LIST, opts);

const SUPERMARKET = storeLayout({ id: "supermarket", name: "Mon supermarché", kind: "classic" });
const ASIAN = storeLayout({
  id: "asian-grocery",
  name: "L'épicerie asiatique",
  kind: "world",
  order: ["produce", "southeast-asia", "east-asia", "south-asia", "frozen"],
  hidden: [...AISLES].filter((a) => a !== "world" && a !== "produce" && a !== "frozen"),
  moves: { "thai-basil": "produce" },
});

function Demo({ initial }: { initial: StoreLayout }) {
  const [layout, setLayout] = useState(initial);
  return (
    <AisleArranger
      items={BASKET}
      layout={layout}
      onLayoutChange={setLayout}
      icon={shelfIcon}
      onReset={() => setLayout(initial)}
    />
  );
}

const meta: Meta<typeof AisleArranger> = {
  title: "Explore/AisleArranger",
  component: AisleArranger,
  parameters: {
    docs: {
      description: {
        component:
          "Where the visitor arranges a store to match the real one — « Ranger mes rayons » on the shopping " +
          "page. Every change goes up through `onLayoutChange` as a new `StoreLayout`: the parent holds each " +
          "store's layout, as it holds the basket, and `AisleRoute` walks it.\n\n" +
          "**What can be arranged.** The aisles, in the order they are walked from the door. The aisles this store " +
          "hasn't (the eye): they keep their place, struck through, and their lines go to « Autres ». A foodstuff " +
          "filed on another aisle — remembered by `ref`, for this store only, every time it comes back to the " +
          "basket; « rangé ici par toi » says so, and the backwards arrow puts it back home. The lines of an " +
          "aisle, in the order of its shelves. In a supermarket's « produits du monde », the order of its zones — " +
          "an article moves only inside its own zone.\n\n" +
          "**Three ways, always.** The pointer or a finger drags a grip: the row folds and follows, and a dashed " +
          "slot opens where it would land, the others moving aside (the magnet); the numbers follow. The keyboard " +
          "moves a focused grip with the up and down arrows. Buttons do the rest: up and down, the eye, the " +
          "double arrow that opens « Changer de rayon » — the store's aisles in the order of the route.\n\n" +
          "**Between aisles.** A line dropped among another open aisle's lines changes aisle at that place; " +
          "dropped on a folded aisle, it goes at its end. Held 0.6 s over a folded aisle, a line opens it; moving " +
          "on to another aisle folds it again, unless it was open when the drag began.\n\n" +
          "**The grip is never on a button.** It only sits where it really drags. The page's « Ranger mes " +
          "rayons » button carries Tabler's `route`.\n\n" +
          "**Announcements.** Every change is said in a polite live region, a whole sentence of the `explore` " +
          "catalog (`aisleArranger.*`) in the page's language — « Fruits et légumes : 2 sur 17 », « oignon : " +
          "rangé en traiteur ». Named inside a sentence, a shelf is written in lower case; English keeps a " +
          "zone's capitals, a proper noun (“onion: filed under Southeast Asia”). The aisles' names come from " +
          "`aisleLabel` and `zoneLabel`, in the same language.",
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
  args: { items: BASKET, layout: SUPERMARKET, onLayoutChange: () => {} },
};
export default meta;
type Story = StoryObj<typeof AisleArranger>;

export const Supermarket: Story = {
  name: "A supermarket",
  parameters: {
    docs: {
      description: {
        story:
          "Every aisle in the default order. Open « Produits du monde »: its zones come as blocks, each with its " +
          "own grip.",
      },
    },
  },
  render: () => <Demo initial={SUPERMARKET} />,
  // Keyboard: an aisle's grip moves it with the arrows, and a live region says where it went.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const grip = canvas.getAllByRole("button", { name: /^Déplacer .*, 1 sur \d+\./ })[0];
    grip.focus();
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(canvasElement.textContent).toMatch(/ : 2 sur \d+/));
  },
};

export const WorldGrocery: Story = {
  name: "A world grocery",
  parameters: {
    docs: {
      description: {
        story:
          "The zones are aisles; the nature aisles start hidden, produce and frozen shown again. The Thai basil " +
          "was filed with the produce: « rangé ici par toi », and the backwards arrow to put it back in « Asie " +
          "du Sud-Est ».",
      },
    },
  },
  render: () => <Demo initial={ASIAN} />,
};
