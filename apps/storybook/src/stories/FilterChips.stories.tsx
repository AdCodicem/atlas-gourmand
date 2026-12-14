import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { FilterChips } from "@atlas-gourmand/ui";
import { tagSign } from "@atlas-gourmand/site";

const OPTIONS = [
  { id: "under-30-min", label: "Moins de 30 min", icon: tagSign("total") },
  { id: "easy", label: "Facile", icon: tagSign("ease") },
  { id: "veg", label: "Végétarien", ink: "green" as const, icon: tagSign("diet:vegetarian") },
  {
    id: "gluten-free",
    label: "Sans gluten",
    ink: "green" as const,
    icon: tagSign("diet:no-gluten"),
  },
  { id: "spicy", label: "Épicé", ink: "red" as const, icon: tagSign("heat") },
];

const meta: Meta<typeof FilterChips> = {
  title: "Explore/FilterChips",
  component: FilterChips,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Multi-select filter chips (country, difficulty, time, diet). Each chip is a `Tag` and carries its sign, " +
          "the one the search gives the same notion.",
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
