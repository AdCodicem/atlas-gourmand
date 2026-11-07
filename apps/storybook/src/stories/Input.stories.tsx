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
        component: "Journal text field — ink frame, cream background, inset shadow.",
      },
    },
  },
  args: { placeholder: "Un plat, un pays…" },
};
export default meta;
type Story = StoryObj<typeof Input>;

export const Simple: Story = {};
export const Complete: Story = {
  args: {
    label: "Destination",
    icon: <Icon icon={IconSearch} />,
    hint: "Ex : bún chả, Mexique",
  },
};
