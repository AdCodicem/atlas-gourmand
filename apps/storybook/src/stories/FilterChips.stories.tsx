import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { FilterChips } from "@atlas-gourmand/ui";

const OPTIONS = [
  { id: "under-30-min", label: "Moins de 30 min" },
  { id: "easy", label: "Facile" },
  { id: "veg", label: "Végétarien", ink: "green" as const },
  { id: "gluten-free", label: "Sans gluten", ink: "green" as const },
  { id: "spicy", label: "Épicé", ink: "red" as const },
];

const meta: Meta<typeof FilterChips> = {
  title: "Explore/FilterChips",
  component: FilterChips,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: "Multi-select filter chips (country, difficulty, time, diet).",
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof FilterChips>;

export const Interactive: Story = {
  render: function Interactive() {
    const [sel, setSel] = useState(["easy"]);
    const toggle = (id: string) =>
      setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
    return <FilterChips label="Filtres" options={OPTIONS} selected={sel} onToggle={toggle} />;
  },
};
