import type { Meta, StoryObj } from "@storybook/react-vite";
import { Select } from "@atlas-gourmand/ui";

const meta: Meta<typeof Select> = {
  title: "Core/Select",
  component: Select,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Native dropdown styled for the journal (ink chevron drawn in CSS)." +
          "\n\n**Accessibility.** Like `Input`, it always has a name: its `label`, or an `aria-label` when the page shows none (in development, a select left without one warns in the console). The focus ring stays; the darker border comes on top of it.",
      },
    },
  },
  args: {
    options: [
      { value: "newest", label: "Plus récentes" },
      { value: "cook-time", label: "Temps de cuisson" },
      { value: "difficulty", label: "Difficulté" },
    ],
  },
};
export default meta;
type Story = StoryObj<typeof Select>;

export const Simple: Story = {
  name: "Without a visible label",
  parameters: {
    docs: {
      description: {
        story:
          "With no `label`, the field still needs a name: an `aria-label` (or `aria-labelledby`) " +
          "says what it chooses. In development, a field left without one warns in the console.",
      },
    },
  },
  args: { "aria-label": "Trier les recettes" },
};
export const WithLabel: Story = { name: "With label", args: { label: "Trier par" } };
export const Grouped: Story = {
  name: "Grouped options",
  parameters: {
    docs: {
      description: {
        story:
          "`group` gathers consecutive options under a heading (`optgroup`) — the unit list " +
          "of `UnitConverter` is built this way.",
      },
    },
  },
  args: {
    label: "Unité",
    options: [
      { value: "g", label: "Gramme", group: "Métrique" },
      { value: "ml", label: "Millilitre", group: "Métrique" },
      { value: "tbsp", label: "Cuillère à soupe", group: "Cuillères" },
      { value: "tsp", label: "Cuillère à café", group: "Cuillères" },
      { value: "us-cup", label: "Cup américaine", group: "Cups" },
    ],
  },
};
