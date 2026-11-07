import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconButton } from "@atlas-gourmand/ui";
import { IconHeart, IconX } from "@tabler/icons-react";
import { Icon } from "../icons";

const meta: Meta<typeof IconButton> = {
  title: "Core/IconButton",
  component: IconButton,
  parameters: {
    docs: {
      description: {
        component:
          "Square icon-only button (favorites, close, stepper…). Always provide `label` (accessibility: aria-label + title).",
      },
    },
  },
  args: { label: "Ajouter aux favoris", children: <Icon icon={IconHeart} /> },
};
export default meta;
type Story = StoryObj<typeof IconButton>;

export const Ghost: Story = {};
export const Outline: Story = { args: { variant: "outline" } };
export const Small: Story = {
  args: { size: "sm", label: "Fermer", children: <Icon icon={IconX} /> },
};
export const Disabled: Story = { args: { disabled: true } };
