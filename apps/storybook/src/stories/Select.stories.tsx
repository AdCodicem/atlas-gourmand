import type { Meta, StoryObj } from "@storybook/react-vite";
import { Select } from "@atlas-gourmand/ui";

const meta: Meta<typeof Select> = {
  title: "Core/Select",
  component: Select,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: "Liste déroulante native stylée carnet (chevron encre dessiné en CSS).",
      },
    },
  },
  args: { options: ["Plus récentes", "Temps de cuisson", "Difficulté"] },
};
export default meta;
type Story = StoryObj<typeof Select>;

export const Simple: Story = {};
export const AvecLabel: Story = { name: "Avec label", args: { label: "Trier par" } };
