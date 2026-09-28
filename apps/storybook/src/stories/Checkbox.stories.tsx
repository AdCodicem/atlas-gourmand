import type { Meta, StoryObj } from "@storybook/react-vite";
import { Checkbox } from "@atlas-gourmand/ui";

const meta: Meta<typeof Checkbox> = {
  title: "Core/Checkbox",
  component: Checkbox,
  parameters: {
    docs: {
      description: {
        component:
          'Checkbox with a green "customs stamp" tick. `strikeWhenChecked` strikes the label through once checked (shopping list).',
      },
    },
  },
  args: { children: "400 g de nouilles bánh phở" },
};
export default meta;
type Story = StoryObj<typeof Checkbox>;

export const Simple: Story = {};
export const Checked: Story = { args: { defaultChecked: true } };
export const StrikeWhenChecked: Story = {
  name: "Struck through when checked",
  args: { strikeWhenChecked: true, defaultChecked: true },
};
