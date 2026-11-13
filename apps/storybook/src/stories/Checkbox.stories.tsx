import type { Meta, StoryObj } from "@storybook/react-vite";
import { Checkbox } from "@atlas-gourmand/ui";

const meta: Meta<typeof Checkbox> = {
  title: "Core/Checkbox",
  component: Checkbox,
  parameters: {
    docs: {
      description: {
        component:
          'Checkbox with a green "customs stamp" tick. `strikeWhenChecked` strikes the label through once checked (shopping list).' +
          "\n\n**Accessibility.** The native box stays in the page, out of sight, so it keeps the keyboard and screen reader behavior. `hint` adds a line under the label, tied by `aria-describedby` and never part of the name. `disabled` keeps the state, faded. Under Windows' forced colors the box redraws its state in system colors.",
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
