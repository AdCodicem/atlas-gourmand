import type { Meta, StoryObj } from "@storybook/react-vite";
import { ShoppingList } from "@atlas-gourmand/ui";

const meta: Meta<typeof ShoppingList> = {
  title: "Explorer/ShoppingList",
  component: ShoppingList,
  parameters: {
    docs: {
      description: {
        component:
          "Liste de courses générée depuis les ingrédients (déjà mis à l'échelle). Les articles cochés sont barrés.",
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
    items: [
      { id: "1", label: "400 g de nouilles bánh phở" },
      { id: "2", label: "800 g de plat de côte" },
      { id: "3", label: "60 g de gingembre frais" },
      { id: "4", label: "3 étoiles d'anis" },
      { id: "5", label: "3 c. à s. de nuoc-mâm" },
    ],
  },
};
export default meta;
type Story = StoryObj<typeof ShoppingList>;

export const Simple: Story = {};
