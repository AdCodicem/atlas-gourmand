import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Card,
  IngredientList,
  PortionCalculator,
  DEMO_INGREDIENTS,
  DEMO_INGREDIENT_GROUPS,
} from "@atlas-gourmand/ui";

const meta: Meta<typeof PortionCalculator> = {
  title: "Recipe/PortionCalculator",
  component: PortionCalculator,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          '"How many people" stepper (1–16). Pair it with `IngredientList`: pass the value as `servings`. ' +
          "A single stepper per recipe, even when the ingredients are split into sub-preparations — " +
          "the whole block rescales in a single gesture.\n\n" +
          "**Words.** The label (« Explorateurs à table »), the buttons' names (« Moins », « Plus ») and the unit " +
          "(« pers. ») come from the `ui` catalog (`portionCalculator.*`), in the reader's language; the unit agrees " +
          "with the count where the language does — “1 serving”, “4 servings” in English, « pers. » either way in French.",
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof PortionCalculator>;

export const Simple: Story = {};

export const WithIngredients: Story = {
  name: "With ingredient list",
  render: function WithIngredients() {
    const [n, setN] = useState(4);
    return (
      <Card style={{ maxWidth: 420 }}>
        <PortionCalculator value={n} onChange={setN} />
        <div style={{ height: 16 }} />
        <IngredientList ingredients={DEMO_INGREDIENTS} baseServings={4} servings={n} />
      </Card>
    );
  },
};

export const WithSubPreparations: Story = {
  name: "With sub-preparations",
  render: function WithSubPreparations() {
    const [n, setN] = useState(4);
    return (
      <Card style={{ maxWidth: 420 }}>
        <PortionCalculator value={n} onChange={setN} />
        <div style={{ height: 16 }} />
        <IngredientList ingredients={DEMO_INGREDIENT_GROUPS} baseServings={4} servings={n} />
      </Card>
    );
  },
};
