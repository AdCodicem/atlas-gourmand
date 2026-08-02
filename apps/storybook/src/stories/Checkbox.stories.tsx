import type { Meta, StoryObj } from "@storybook/react-vite";
import { Checkbox } from "@atlas-gourmand/ui";

const meta: Meta<typeof Checkbox> = {
  title: "Core/Checkbox",
  component: Checkbox,
  parameters: {
    docs: {
      description: {
        component:
          "Case à cocher, coche verte « tampon douane ». `strikeWhenChecked` barre le libellé une fois coché (liste de courses).",
      },
    },
  },
  args: { children: "400 g de nouilles bánh phở" },
};
export default meta;
type Story = StoryObj<typeof Checkbox>;

export const Simple: Story = {};
export const Cochee: Story = { name: "Cochée", args: { defaultChecked: true } };
export const Barree: Story = {
  name: "Barrée quand cochée",
  args: { strikeWhenChecked: true, defaultChecked: true },
};
