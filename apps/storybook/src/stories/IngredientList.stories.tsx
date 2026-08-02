import type { Meta, StoryObj } from "@storybook/react-vite";
import { IngredientList, DEMO_INGREDIENTS } from "@atlas-gourmand/ui";

const meta: Meta<typeof IngredientList> = {
  title: "Recette/IngredientList",
  component: IngredientList,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Liste d'ingrédients à quantités recalculées — arrondis intelligents " +
          "(1,33 œuf → « 1 gros œuf », 666 g → 670 g, 1500 ml → 1,5 l), fractions ½ ¼ ⅓, pluriels français.",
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
  args: { ingredients: DEMO_INGREDIENTS, baseServings: 4 },
};
export default meta;
type Story = StoryObj<typeof IngredientList>;

export const QuatrePersonnes: Story = { name: "Pour 4 (base)", args: { servings: 4 } };
export const SixPersonnes: Story = { name: "Pour 6 (recalculée)", args: { servings: 6 } };
export const DeuxPersonnes: Story = { name: "Pour 2 (fractions)", args: { servings: 2 } };
