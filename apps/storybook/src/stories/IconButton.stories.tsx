import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconButton } from "@atlas-gourmand/ui";
import { Heart, X } from "lucide-react";
import { Icon } from "../icons";

const meta: Meta<typeof IconButton> = {
  title: "Core/IconButton",
  component: IconButton,
  parameters: {
    docs: {
      description: {
        component:
          "Bouton carré à icône seule (favoris, fermer, stepper…). Toujours fournir `label` (accessibilité : aria-label + title).",
      },
    },
  },
  args: { label: "Ajouter aux favoris", children: <Icon icon={Heart} /> },
};
export default meta;
type Story = StoryObj<typeof IconButton>;

export const Ghost: Story = {};
export const Outline: Story = { args: { variant: "outline" } };
export const Petit: Story = {
  args: { size: "sm", label: "Fermer", children: <Icon icon={X} /> },
};
export const Desactive: Story = { name: "Désactivé", args: { disabled: true } };
