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
  title: "Recette/PortionCalculator",
  component: PortionCalculator,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Stepper « pour combien de personnes » (1–16). À coupler avec `IngredientList` : passer la valeur en `servings`. " +
          "Un seul stepper par recette, même quand les ingrédients sont découpés en sous-préparations — " +
          "tout le bloc se recalcule d'un seul geste.",
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof PortionCalculator>;

export const Simple: Story = {};

export const AvecIngredients: Story = {
  name: "Avec liste d'ingrédients",
  render: function AvecIngredients() {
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

export const AvecSousPreparations: Story = {
  name: "Avec sous-préparations",
  render: function AvecSousPreparations() {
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
