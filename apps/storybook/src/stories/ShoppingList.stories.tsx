import type { Meta, StoryObj } from "@storybook/react-vite";
import { addToBasket, DEMO_PANTRY, ShoppingList, type Ingredient } from "@atlas-gourmand/ui";

const opts = { pantry: DEMO_PANTRY };

/** The phở, for 4 — as it comes out of the recipe page. */
const PHO: Ingredient[] = [
  { ref: "banh-pho-noodles", qty: 400, unit: "g" },
  { ref: "beef-shank", qty: 300, unit: "g", prep: "à trancher fin" },
  { ref: "ginger", qty: 60, unit: "g" },
  { ref: "star-anise", qty: 3 },
  { ref: "fish-sauce", qty: 3, unit: "tbsp" },
  { ref: "lime", qty: 2 },
];

/** Another recipe, later on: it has three foodstuffs in common with the phở. */
const CEVICHE: Ingredient[] = [
  { ref: "lime", qty: 8 },
  { ref: "onion", qty: 1, prep: "en fines lamelles" },
  { ref: "ginger", qty: 0.02, unit: "kg" },
  { ref: "birds-eye-chili", qty: 2, note: "le plus rouge" },
];

const meta: Meta<typeof ShoppingList> = {
  title: "Explore/ShoppingList",
  component: ShoppingList,
  parameters: {
    docs: {
      description: {
        component:
          "The shopping list displays an already-merged basket (`addToBasket`): one line per " +
          "foodstuff, whichever recipes brought it in. Checked items are struck through.\n\n" +
          "**What merging groups together.** The key is the foodstuff's `ref`, never the written name: " +
          "two recipes that spell the same beef differently land on the same line, " +
          "and it's the catalog's name that is displayed — at the market you look for the foodstuff, not for a " +
          "recipe's wording. The gesture (`prep`) stays on the recipe page; the buying " +
          "criterion (`note`) follows, and distinct criteria accumulate in italics.\n\n" +
          "**Units.** What converts adds up (g ↔ kg, ml ↔ cl/dl/l); the rest sits side by side " +
          "on the line — « 300 g + 2 tranches ». A spoon is not a volume: it doesn't " +
          "melt into milliliters. Nothing is rounded when adding, only at display time — " +
          "three thirds of a spoon make one spoon, not three quarters.\n\n" +
          "**Adding, removing.** Every add sums: going back to a recipe adds the " +
          "same amount again. `onRemove` puts the remove control at the end of each line and `onClear` the " +
          "« tout effacer » (clear all) at the foot of the list — without them the list can only grow.\n\n" +
          "**Where to find it.** `onOpen` adds an arrow to the lines whose foodstuff has a sheet in the cellar " +
          "(`openable` says which): it opens the sheet on its « Où le trouver » section, where the partner addresses " +
          "are. The name stays the checkbox's label — a link inside it would check the line instead of following it.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 380 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    items: addToBasket([], PHO, opts),
    onRemove: () => {},
    onClear: () => {},
  },
};
export default meta;
type Story = StoryObj<typeof ShoppingList>;

export const OneRecipe: Story = { name: "One recipe" };

export const TwoRecipes: Story = {
  name: "Two recipes added together",
  parameters: {
    docs: {
      description: {
        story:
          "The phở, then a ceviche. The limes go from 2 to 10, the ginger adds up " +
          "60 g and 0.02 kg into 80 g, and the chili arrives with its buying criterion. The foodstuffs " +
          "the two recipes don't share keep their own line.",
      },
    },
  },
  args: { items: addToBasket(addToBasket([], PHO, opts), CEVICHE, opts) },
};

export const Doubled: Story = {
  name: "The same recipe, twice",
  parameters: {
    docs: {
      description: {
        story: "Every add sums — you place the order again, you don't replace it.",
      },
    },
  },
  args: { items: addToBasket(addToBasket([], PHO, opts), PHO, opts) },
};

export const Empty: Story = {
  name: "Empty list",
  args: { items: [] },
};

export const NoRemoval: Story = {
  name: "Without removing or clearing",
  parameters: {
    docs: {
      description: {
        story:
          "Without `onRemove` or `onClear`, the list is content with being checked off: no cross at the end " +
          "of the lines, no list footer.",
      },
    },
  },
  args: { onRemove: undefined, onClear: undefined },
};
