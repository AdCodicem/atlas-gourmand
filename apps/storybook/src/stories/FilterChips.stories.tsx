import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { FilterChips } from "@atlas-gourmand/ui";

const OPTIONS = [
  { id: "-30", label: "Moins de 30 min" },
  { id: "facile", label: "Facile" },
  { id: "veg", label: "Végétarien", ink: "green" as const },
  { id: "sansgluten", label: "Sans gluten", ink: "green" as const },
  { id: "epice", label: "Épicé", ink: "red" as const },
];

const meta: Meta<typeof FilterChips> = {
  title: "Explorer/FilterChips",
  component: FilterChips,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: "Filtres en chips multi-sélection (pays, difficulté, temps, régime).",
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof FilterChips>;

export const Interactif: Story = {
  render: function Interactif() {
    const [sel, setSel] = useState(["facile"]);
    const toggle = (id: string) =>
      setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
    return <FilterChips label="Filtres" options={OPTIONS} selected={sel} onToggle={toggle} />;
  },
};
