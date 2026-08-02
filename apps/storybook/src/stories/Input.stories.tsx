import type { Meta, StoryObj } from "@storybook/react-vite";
import { Input } from "@atlas-gourmand/ui";
import { Search } from "lucide-react";
import { Icon } from "../icons";

const meta: Meta<typeof Input> = {
  title: "Core/Input",
  component: Input,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: "Champ texte du carnet — cadre encre, fond crème, ombre inset.",
      },
    },
  },
  args: { placeholder: "Un plat, un pays…" },
};
export default meta;
type Story = StoryObj<typeof Input>;

export const Simple: Story = {};
export const Complet: Story = {
  args: {
    label: "Destination",
    icon: <Icon icon={Search} />,
    hint: "Ex : bún chả, Mexique",
  },
};
