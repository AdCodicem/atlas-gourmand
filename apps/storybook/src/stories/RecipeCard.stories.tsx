import type { Meta, StoryObj } from "@storybook/react-vite";
import { RecipeCard } from "@atlas-gourmand/ui";
import { Clock } from "lucide-react";
import { Icon } from "../icons";

const meta: Meta<typeof RecipeCard> = {
  title: "Recette/RecipeCard",
  component: RecipeCard,
  parameters: {
    docs: {
      description: {
        component:
          "Carte recette (grilles de listing) : croquis en tête, tampon visa qui déborde sur le corps, " +
          "**titre en langue d'origine** (diacritiques respectés), description française en dessous.\n\n" +
          "La carte s'adapte à **sa colonne**, pas à l'écran : sous 300px de large le croquis s'aplatit et le " +
          "titre passe en 17px, sous 240px le tampon se pose plus petit. Une carte glissée dans une barre " +
          "latérale étroite se compacte donc même sur un grand écran.\n\n" +
          "`cooked` marque une recette déjà réalisée : la mention manuscrite « fait ! » se pose dans le coin " +
          "gauche du croquis, celui que le tampon laisse libre. C’est le reflet, dans les listings, du tampon " +
          "gagné en fin de recette avec `StampAction` — jamais une étiquette d’interface.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 340 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    title: "Phở bò",
    subtitle: "Soupe de bœuf, bouillon d'épices du petit matin",
    country: "Việt Nam",
    region: "Hanoï",
    time: "3 h 30",
    timeIcon: <Icon icon={Clock} size={14} />,
    tags: [{ label: "Réconfort" }],
  },
};
export default meta;
type Story = StoryObj<typeof RecipeCard>;

export const Ronde: Story = {};
export const TamponRectangle: Story = {
  name: "Tampon rectangle",
  args: {
    title: "Bún chả",
    subtitle: "Porc grillé au charbon, vermicelles, herbes fraîches",
    ink: "blue",
    stampShape: "rect",
    time: "40 min",
    tags: [{ label: "Facile", ink: "green" }],
  },
};
export const TamponEcusson: Story = {
  name: "Tampon écusson",
  args: {
    title: "Mole poblano",
    subtitle: "Dinde mijotée, sauce cacao et piments séchés",
    country: "Mexique",
    region: "Puebla",
    ink: "purple",
    stampShape: "hex",
    time: "2 h",
    tags: [{ label: "Épicé", ink: "red" }],
  },
};
export const DejaFaite: Story = {
  name: "Déjà réalisée",
  parameters: {
    docs: {
      description: {
        story:
          "Le carnet a été tamponné : la carte le dit à la main, sans étiquette. Le tampon du croquis reste " +
          "celui du pays — il situe la recette, il ne dit pas qu’elle est faite.",
      },
    },
  },
  args: { cooked: true },
};
