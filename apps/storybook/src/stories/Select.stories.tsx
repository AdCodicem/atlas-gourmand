import type { Meta, StoryObj } from "@storybook/react-vite";
import { Select } from "@atlas-gourmand/ui";

const meta: Meta<typeof Select> = {
  title: "Core/Select",
  component: Select,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: "Native dropdown styled for the journal (ink chevron drawn in CSS).",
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

export const Simple: Story = {};
export const WithLabel: Story = { name: "With label", args: { label: "Trier par" } };
