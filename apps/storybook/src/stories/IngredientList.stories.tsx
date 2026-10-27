import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  IngredientList,
  DEMO_INGREDIENTS,
  DEMO_INGREDIENT_GROUPS,
  DEMO_PANTRY,
} from "@atlas-gourmand/ui";

const meta: Meta<typeof IngredientList> = {
  title: "Recipe/IngredientList",
  component: IngredientList,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Ingredient list with rescaled quantities — intelligent rounding " +
          "(1.33 eggs → « 1 gros œuf », 666 g → 670 g, 1500 ml → 1,5 l), ½ ¼ ⅓ fractions, French plurals.\n\n" +
          "**Catalog.** A line doesn't name a foodstuff, it references it: `ref` points to " +
          "an entry of the `pantry` (`{ name, aisle, plural?, whole?, caliber? }`), which supplies the name " +
          "and the agreements. It is this key, not the written name, that brings two recipes together in the " +
          "shopping list — « gîte de bœuf » here and « bœuf à fondue » elsewhere add up " +
          'if both carry `ref: "beef-shank"`. The recipe keeps the last word: a `name` ' +
          "written on the line wins over the catalog's (the journal's spelling wins), " +
          "as does a `whole`/`caliber` set on the spot.\n\n" +
          "**Comments.** Whatever isn't the foodstuff comes out of the name and is written in italics beside it. " +
          "`prep` carries the gesture or use specific to this recipe (« à trancher fin » (to slice thin), " +
          "« pour le bò tái » (for the bò tái)) and never follows into the basket — nobody buys thin-sliced beef. " +
          "`note` carries the buying criterion (« bien mûre » (nice and ripe), « le plus doux » (the mildest)): it holds " +
          "for the foodstuff itself, and the shopping list picks it up. Writing « gîte de bœuf à trancher fin » into the " +
          "name is a bug: the foodstuff becomes unfindable for the basket.\n\n" +
          "**To the encyclopedia.** `foodstuffLink(ref)` turns a foodstuff's name into a link to its sheet — return " +
          "`{ href }` or `{ onClick }` for the refs that have one, `undefined` for the others. A dotted underline " +
          "in faded ink: the list must still read as a list. Plain lines only — a choice between alternatives is " +
          "already a control. Add a `peek` (a `PeekSheet`) and the name becomes a `Peek`: it carries the sheet's sign — " +
          "a mortar for a preparation, a base recipe the journal makes rather than buys — and its card comes out on " +
          "hover, focus or a first tap, `href`/`onClick` staying the destination.\n\n" +
          "**Optional unit.** `unit` is only for actual units of measure (g, ml, c. à s., botte…). " +
          "A foodstuff counted by the piece carries none: the number stands alone and it's the name that " +
          "agrees — « 2 citrons verts », not « 2 citrons citron vert ». Agreement follows the French " +
          "rules up to the first preposition or parenthesis (« bâtons de cannelle »); " +
          "`plural` takes over for appositions the rule would over-agree " +
          "(« piments oiseau »), and lives in the catalog since it is true of the foodstuff.\n\n" +
          "**Whole foodstuffs and calibers.** `whole: true` marks what can't be cut in " +
          "half: rounded to a whole number, never less than one piece, and nothing more — star anise " +
          "has no size, « 4 anis étoilés » says it all. `caliber` is added for what is " +
          "sold by caliber: the rounding gap is then made up on the size, « 1 gros œuf » (1 large egg) " +
          "when rounding down, « 3 petits œufs » (3 small eggs) when rounding up, nothing under a " +
          "sixth of a piece, where the size wouldn't show. `caliber` implies `whole`; " +
          '`caliber: "f"` agrees in the feminine (« 1 grosse tomate »).\n\n' +
          "**Categories.** Pass `{ title, items }` groups instead of a flat list when the recipe " +
          "has sub-preparations (broth, side sauce, garnish for serving). " +
          "The title is handwritten, lowercase and introduced by « Pour… » (For…) — it's an annotation in the journal, " +
          "not a UI label: no uppercase, no tilt. " +
          "The optional `note` holds the traveler's aside (« à lancer la veille » (start the day before)). " +
          "All groups share the same `baseServings`: the stepper rescales the whole recipe, " +
          "never an isolated sub-preparation.\n\n" +
          "**Optional.** `optional: true` sets the FACULTATIF (optional) micro-label and a checkbox: unchecked, " +
          "the ingredient switches to faded ink and drops out of `onSelectionChange` (the shopping list can follow). " +
          "On an `IngredientGroup`, a single box covers the whole sub-preparation — don't repeat " +
          "`optional` on each of its lines.\n\n" +
          "**Alternatives.** `alternatives: [{ ref, name?, qty?, unit?, note? }]` unfolds one line per option, " +
          "each with its rescaled quantity and its nuance: the choice is an informed one, without having to toggle " +
          "to find out what you get. The bullet falls into the same gutter as the FACULTATIF boxes — " +
          "a single decision column: you choose on the left and read on the right. " +
          "The alternative carries its own `ref` (it's a different foodstuff, it will go into the basket under its own name) " +
          "and can carry its own quantity (½ c. à c. of Cayenne for 1 c. à c. of Espelette) " +
          "or inherit the ingredient's; `note` serves the nuance that helps choose " +
          "(« plus fort » (hotter), « sans poisson » (fish-free)), never a judgment. It inherits neither the ingredient's " +
          "`plural` nor its `prep`: the name has changed, and so has the gesture. " +
          "An ingredient that is both `optional` and has alternatives carries no checkbox: " +
          "« sans … » (without …) simply becomes the group's last option.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 420 }}>
        <Story />
      </div>
    ),
  ],
  args: { ingredients: DEMO_INGREDIENTS, pantry: DEMO_PANTRY, baseServings: 4 },
};
export default meta;
type Story = StoryObj<typeof IngredientList>;

export const ServesFour: Story = { name: "Serves 4 (base)", args: { servings: 4 } };
export const ServesSix: Story = { name: "Serves 6 (rescaled)", args: { servings: 6 } };
export const ServesTwo: Story = { name: "Serves 2 (fractions)", args: { servings: 2 } };

export const Comments: Story = {
  name: "Gesture, use and buying criterion",
  parameters: {
    docs: {
      description: {
        story:
          "The line's name states only the foodstuff — it's what goes to the basket and adds up " +
          "there. Everything else is written in italics beside it: the gesture and the use (`prep`, " +
          "« à trancher fin », « pour le bò tái »), which stay on the page; the buying criterion " +
          "(`note`, « bien mûr »), which follows the foodstuff all the way to the market. On the last line the " +
          "two follow each other, the criterion first.",
      },
    },
  },
  args: {
    servings: 4,
    ingredients: [
      { ref: "beef-shank", qty: 300, unit: "g", prep: "à trancher fin" },
      { ref: "egg", qty: 1.33, prep: "pour le bò tái" },
      { ref: "onion", qty: 2, prep: "à griller à sec" },
      { ref: "tomato", qty: 3, note: "bien mûre", prep: "en quartiers" },
    ],
  },
};

export const NoUnit: Story = {
  name: "Foodstuffs counted by the piece",
  args: {
    servings: 6,
    ingredients: [
      { ref: "lime", qty: 2 },
      { ref: "onion", qty: 2 },
      { ref: "cinnamon-stick", qty: 1 },
      { ref: "birds-eye-chili", qty: 2 },
      { ref: "egg", qty: 1.33, prep: "pour le bò tái" },
      { ref: "ginger", qty: 60, unit: "g" },
    ],
  },
};

export const Calibers: Story = {
  name: "Whole foodstuffs and calibers",
  parameters: {
    docs: {
      description: {
        story:
          "A base recipe for 4, served to 5: everything is multiplied by 1.25 and none of it " +
          "can be cut. The rounding gap then shows in the size asked for — 1 egg becomes 1.25, " +
          "hence « 1 gros œuf »; 3 tomatoes become 3.75, hence « 4 petites tomates ». " +
          "Only beyond a sixth of a piece: 4 onions for 5 land exactly on 5, the number " +
          "stays bare. Star anise has no caliber (`whole` without `caliber`), its 3.75 are served as " +
          "4 stars with no qualifier. At the bottom, the cinnamon and the lime are a reminder that a " +
          "foodstuff you can cut keeps its fractions. None of these lines says how it is " +
          "counted: `whole` and `caliber` are true of the foodstuff, they live in the catalog.",
      },
    },
  },
  args: {
    baseServings: 4,
    servings: 5,
    ingredients: [
      { ref: "egg", qty: 1 },
      { ref: "tomato", qty: 3 },
      { ref: "onion", qty: 4, caliber: true },
      { ref: "star-anise", qty: 3 },
      { ref: "cinnamon-stick", qty: 1 },
      { ref: "lime", qty: 2 },
      { ref: "ginger", qty: 60, unit: "g" },
    ],
  },
};

export const Groups: Story = {
  name: "By sub-preparation",
  args: { ingredients: DEMO_INGREDIENT_GROUPS, servings: 4 },
};

export const RescaledGroups: Story = {
  name: "By sub-preparation, serves 8",
  args: { ingredients: DEMO_INGREDIENT_GROUPS, servings: 8 },
};

export const CollapsibleGroups: Story = {
  name: "Collapsible groups",
  args: {
    ingredients: [
      DEMO_INGREDIENT_GROUPS[0],
      DEMO_INGREDIENT_GROUPS[1],
      { ...DEMO_INGREDIENT_GROUPS[2], defaultOpen: false },
    ],
    servings: 4,
    collapsible: true,
  },
};

export const GroupsWithoutCounts: Story = {
  name: "Groups without counts",
  args: { ingredients: DEMO_INGREDIENT_GROUPS, servings: 4, showCounts: false },
};

export const OptionalIngredients: Story = {
  name: "Optional ingredients",
  args: {
    servings: 4,
    ingredients: [
      { ref: "cilantro", qty: 0.5, unit: "bunch" },
      { ref: "thai-basil", qty: 0.5, unit: "bunch" },
      { ref: "bean-sprouts", qty: 150, unit: "g" },
      { ref: "birds-eye-chili", qty: 2, optional: true },
      {
        ref: "dried-shrimp",
        qty: 1,
        unit: "tsp",
        optional: true,
        defaultIncluded: false,
      },
    ],
  },
};

export const Alternatives: Story = {
  name: "Alternatives to choose from",
  args: {
    servings: 4,
    ingredients: [
      {
        ref: "espelette-pepper",
        qty: 1,
        unit: "tsp",
        note: "le plus doux",
        alternatives: [
          { ref: "cayenne-pepper", qty: 0.5, unit: "tsp", note: "plus fort" },
          { ref: "smoked-paprika", qty: 2, unit: "tsp", note: "fumé, pas piquant" },
        ],
      },
      {
        ref: "fish-sauce",
        qty: 3,
        unit: "tbsp",
        alternatives: [{ ref: "soy-sauce", note: "sans poisson" }],
      },
      { ref: "ginger", qty: 60, unit: "g" },
    ],
  },
};

export const OptionalGroup: Story = {
  name: "Optional sub-preparation",
  args: { ingredients: DEMO_INGREDIENT_GROUPS, servings: 4, collapsible: true },
};

export const OptionalWithAlternatives: Story = {
  name: "Optional with alternatives",
  args: {
    servings: 4,
    ingredients: [
      { ref: "cilantro", qty: 0.5, unit: "bunch" },
      { ref: "thai-basil", qty: 0.5, unit: "bunch" },
      {
        ref: "birds-eye-chili",
        qty: 2,
        optional: true,
        alternatives: [{ ref: "cayenne-pepper", qty: 0.5, unit: "tsp", note: "plus fort" }],
      },
    ],
  },
};

export const WithPreviews: Story = {
  name: "With a quick look at the sheets",
  parameters: {
    docs: {
      description: {
        story:
          "`foodstuffLink` returns a `peek` for what has a page: the coriander carries the little card of a " +
          "encyclopedia sheet, the dấm tỏi the mortar of a preparation — a base recipe to make ahead, not a foodstuff " +
          "to buy. The lime has neither: it stays plain text.",
      },
    },
  },
  args: {
    servings: 4,
    ingredients: [
      { ref: "cilantro", qty: 0.5, unit: "bunch" },
      { ref: "lime", qty: 2, prep: "en quartiers" },
      { ref: "garlic-vinegar", name: "dấm tỏi", qty: 2, unit: "tbsp", optional: true },
    ],
    foodstuffLink: (ref) =>
      ref === "cilantro"
        ? {
            onClick: () => {},
            peek: {
              heading: "Encyclopédie · herbe",
              reference: "n° 029",
              name: "Ngò rí",
              lang: "vi",
              lede: "La coriandre. Au Việt Nam, elle tombe hachée sur le bol de phở avec la ciboule, au Nord comme au Sud.",
              rows: [
                { label: "Si tu n'en as pas", value: "le ngò gai, moitié moins" },
                { label: "Où le trouver", value: "partout, au rayon frais" },
              ],
            },
          }
        : ref === "garlic-vinegar"
          ? {
              onClick: () => {},
              peek: {
                kind: "preparation",
                heading: "Carnet · recette de base",
                reference: "Việt Nam",
                name: "Dấm tỏi",
                lang: "vi",
                lede: "Vinaigre de riz à l'ail et au piment, celui des tables de phở à Hanoï",
                imageNote: "bocal d'ail au vinaigre",
                rows: [
                  { label: "Temps", value: "10 min, puis trois jours de repos" },
                  { label: "Dedans", value: "ail, piment oiseau, vinaigre de riz" },
                  { label: "Se garde", value: "un mois au frais, bocal fermé" },
                ],
              },
            }
          : undefined,
  },
};
