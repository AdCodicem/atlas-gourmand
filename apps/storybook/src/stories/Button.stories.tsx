import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@atlas-gourmand/ui";
import { ShoppingCart } from "lucide-react";
import { Icon } from "../icons";

const meta: Meta<typeof Button> = {
  title: "Core/Button",
  component: Button,
  parameters: {
    docs: {
      description: {
        component:
          "Bouton d'action — primaire vermillon (**un seul par vue**), secondaire à cadre encre, ghost discret.\n\n" +
          "Libellés à l'infinitif ou impératif tutoyé (« Ajouter au carnet »).\n\n" +
          "`full` prend toute la largeur — et c'est **le seul bouton autorisé à passer sur deux lignes** : " +
          "un libellé long (« Mettre ces 17 ingrédients dans la liste ») se replie au lieu de déborder d'une " +
          "carte étroite. Partout ailleurs le libellé reste sur une ligne, quitte à devoir être raccourci.",
      },
    },
  },
  args: { children: "Embarquer" },
};
export default meta;
type Story = StoryObj<typeof Button>;

export const Primaire: Story = {};
export const Secondaire: Story = { args: { variant: "secondary", children: "Voir la recette" } };
export const Ghost: Story = { args: { variant: "ghost", children: "Plus tard" } };
export const Petit: Story = {
  args: { size: "sm", variant: "secondary", children: "Voir la recette" },
};
export const AvecIcone: Story = {
  name: "Avec icône",
  args: { icon: <Icon icon={ShoppingCart} />, children: "Tout mettre dans la liste" },
};
export const Desactive: Story = { name: "Désactivé", args: { disabled: true } };
export const PleineLargeur: Story = {
  name: "Pleine largeur",
  args: { full: true, children: "Ajouter au carnet" },
  parameters: { layout: "padded" },
};
