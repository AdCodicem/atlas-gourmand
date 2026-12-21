import type { Meta, StoryObj } from "@storybook/react-vite";
import { demoBasket, DEMO_PANTRY, ShoppingList, type Ingredient } from "@atlas-gourmand/ui";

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
          "**Made, not bought.** A line that cites a preparation — a base recipe another recipe calls for, like " +
          "the garlic vinegar of a phở — never enters the list: `addToBasket` takes `preparations` (`{ items, yield? }` " +
          "by `ref`) and pours what a **whole batch** takes in its place. Nobody makes two spoonfuls of dấm tỏi: it is " +
          "a jar, and a second one only when the line asks for more than the first gives. What the batch takes adds up " +
          "with what the recipes already brought.\n\n" +
          "**Where to find it.** `onOpen` adds an arrow to the lines whose foodstuff has a sheet in the encyclopedia " +
          "(`openable` says which): it opens the sheet on its « Où le trouver » section, where the partner addresses " +
          "are. The name stays the checkbox's label — a link inside it would check the line instead of following it.\n\n" +
          "**A quick look first.** `peek(ref)` returns a `PeekSheet` for the lines that have a sheet: the line then " +
          "ends on the **little card** instead of the arrow — a `Peek` whose card comes out on hover, focus or a first " +
          "tap, and whose link opens the sheet. The arrow said « you are leaving this page »; the card says « there " +
          "is a sheet on this ». Never on the name: it checks the line.\n\n" +
          "**In another language.** The quantities are written by the page's grammar (`formatLine(line, grammar)`: " +
          "« 1,5 kg », “1.5 kg”), the list's own words come from the `explore` catalog (« Tout effacer », “Clear " +
          "all”). The journal keeps no word of a line (M07): its ref, its amounts and the keys of the recipe " +
          "lines that brought a buying criterion (`BasketEntry`). The app dresses them in the page's language " +
          "with `dressBasket` — the pantry's name and agreements, each key's criterion, two that read the same " +
          "written once —, so a change of language rewrites nothing.",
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
    items: demoBasket(PHO, opts),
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
  args: { items: demoBasket(CEVICHE, opts, demoBasket(PHO, opts)) },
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
  args: { items: demoBasket(PHO, opts, demoBasket(PHO, opts)) },
};

export const WithAPreparation: Story = {
  name: "A preparation, poured as a batch",
  parameters: {
    docs: {
      description: {
        story:
          "The phở with its optional « 2 c. à s. dấm tỏi ». The list shows no dấm tỏi: it got a jar's worth instead — " +
          "ten cloves of garlic, 250 ml of rice vinegar, and two chilies that join the two the phở already asked for.",
      },
    },
  },
  args: {
    items: demoBasket(
      [...PHO, { ref: "birds-eye-chili", qty: 2 }, { ref: "garlic-vinegar", qty: 2, unit: "tbsp" }],
      {
        ...opts,
        preparations: {
          "garlic-vinegar": {
            yield: { qty: 250, unit: "ml" },
            items: [
              { ref: "garlic", qty: 10, unit: "clove" },
              { ref: "birds-eye-chili", qty: 2 },
              { ref: "rice-vinegar", qty: 250, unit: "ml" },
            ],
          },
        },
      },
    ),
  },
};

export const WithPreviews: Story = {
  name: "With a quick look at the sheets",
  parameters: {
    docs: {
      description: {
        story:
          "Star anise and nuoc-mâm have a sheet in the encyclopedia: their line ends on the little card. Hover it, " +
          "focus it or tap it — the card's link is what opens the sheet.",
      },
    },
  },
  args: {
    // No arrow on the other lines: `onOpen` alone would give every line one.
    openable: () => false,
    onOpen: () => {},
    peek: (ref) =>
      ref === "star-anise"
        ? {
            heading: "Encyclopédie · épice",
            reference: "n° 031",
            name: "Hồi",
            lang: "vi",
            lede: "La badiane. Une étoile à huit branches, cueillie verte dans les montagnes de Lạng Sơn.",
            rows: [
              { label: "À défaut", value: "anis vert ou fenouil, dans une mousseline" },
              { label: "Où le trouver", value: "épiceries asiatiques, magasins d'épices" },
            ],
          }
        : ref === "fish-sauce"
          ? {
              heading: "Encyclopédie · condiment",
              reference: "n° 034",
              name: "Nước mắm",
              lang: "vi",
              lede: "La sauce de poisson. Des anchois et du sel, rien d'autre, et un an de patience dans des cuves de bois.",
              rows: [
                { label: "À défaut", value: "la sauce soja claire, sans poisson" },
                { label: "Où le trouver", value: "épiceries asiatiques, appellation Phú Quốc" },
              ],
            }
          : undefined,
  },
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
