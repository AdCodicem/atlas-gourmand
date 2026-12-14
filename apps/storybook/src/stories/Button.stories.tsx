import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, ButtonLink } from "@atlas-gourmand/ui";
import { IconChefHat } from "@tabler/icons-react";
import { ShoppingBasket } from "lucide-react";
import { Icon } from "../icons";

const meta: Meta<typeof Button> = {
  title: "Core/Button",
  component: Button,
  parameters: {
    docs: {
      description: {
        component:
          "Action button — vermilion primary (**only one per view**), secondary with an ink frame, understated ghost.\n\n" +
          "Labels in the infinitive or the informal-*tu* imperative (« Ajouter au carnet »).\n\n" +
          "`full` takes the full width — and it is **the only button allowed to wrap onto two lines**: " +
          "a long label (« Mettre ces 17 ingrédients dans la liste ») wraps instead of overflowing a " +
          "narrow card. Everywhere else the label stays on one line, even if that means shortening it.\n\n" +
          "What leads to a page is a link, never a button: `ButtonLink` draws a link — the app's router " +
          "link, through `LinkProvider` — with the same variants, sizes and icon (« Je cuisine » opens " +
          "the cooking mode's page).",
      },
    },
  },
  args: { children: "Embarquer" },
};
export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = {};
export const Secondary: Story = { args: { variant: "secondary", children: "Voir la recette" } };
export const Ghost: Story = { args: { variant: "ghost", children: "Plus tard" } };
export const Small: Story = {
  args: { size: "sm", variant: "secondary", children: "Voir la recette" },
};
export const WithIcon: Story = {
  name: "With icon",
  args: { icon: <Icon icon={ShoppingBasket} />, children: "Tout mettre dans la liste" },
};
export const Disabled: Story = { args: { disabled: true } };
export const FullWidth: Story = {
  name: "Full width",
  args: { full: true, children: "Ajouter au carnet" },
  parameters: { layout: "padded" },
};
export const AsALink: Story = {
  name: "As a link",
  render: () => (
    <ButtonLink
      variant="secondary"
      icon={<Icon icon={IconChefHat} />}
      href="/fr/recettes/pho-bo/en-cuisine"
    >
      Je cuisine
    </ButtonLink>
  ),
};
