import type { Meta, StoryObj } from "@storybook/react-vite";
import { Input } from "@atlas-gourmand/ui";
import { IconSearch } from "@tabler/icons-react";
import { Icon } from "../icons";

const meta: Meta<typeof Input> = {
  title: "Core/Input",
  component: Input,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Journal text field — ink frame, cream background, inset shadow." +
          "\n\n**Accessibility.** A field always has a name: its `label`, or an `aria-label` when the page shows none. A placeholder never is one, since it vanishes as soon as the reader types, and a field without a name warns in the console in development. The `hint` is tied to the field by `aria-describedby`, so it is read after the name, not inside it. On focus the darker border comes on top of the focus ring, never instead of it.",
      },
    },
  },
  args: { placeholder: "Un plat, un pays…" },
};
export default meta;
type Story = StoryObj<typeof Input>;

export const Simple: Story = {
  name: "Without a visible label",
  parameters: {
    docs: {
      description: {
        story:
          "With no `label`, an `aria-label` names the field — the placeholder vanishes as soon as " +
          "the reader types, so it never is one.",
      },
    },
  },
  args: { "aria-label": "Rechercher une recette" },
};
export const Complete: Story = {
  args: {
    label: "Destination",
    icon: <Icon icon={IconSearch} />,
    hint: "Ex : bún chả, Mexique",
  },
};
