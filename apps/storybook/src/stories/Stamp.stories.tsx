import type { Meta, StoryObj } from "@storybook/react-vite";
import { Stamp } from "@atlas-gourmand/ui";
import { Utensils } from "lucide-react";
import { Icon } from "../icons";

const meta: Meta<typeof Stamp> = {
  title: "Tampons/Stamp",
  component: Stamp,
  parameters: {
    docs: {
      description: {
        component:
          "Tampon visa de passeport — **la signature visuelle** d'Atlas Gourmand. Marque le pays/région d'origine d'une recette. " +
          "4 formes × 4 encres pour un mur de tampons vivant ; `worn` (défaut) donne l'encre imparfaite, `worn={false}` le rendu net.\n\n" +
          "Toujours une légère rotation (`tilt`, −3 à 2) quand le tampon est posé sur une page ou une photo ; `animate` pour l'effet « coup de tampon ».",
      },
    },
  },
  args: { country: "Việt Nam", region: "Hanoï" },
};
export default meta;
type Story = StoryObj<typeof Stamp>;

export const Rond: Story = { args: { date: "12 mars 2026", tilt: -3 } };
export const Rectangle: Story = {
  args: { shape: "rect", ink: "blue", country: "Mexique", region: "Puebla" },
};
export const Ovale: Story = {
  args: { shape: "oval", ink: "green", country: "Maroc", region: "Fès" },
};
export const Ecusson: Story = {
  name: "Écusson (hex)",
  args: { shape: "hex", ink: "purple", country: "Grèce", region: "Náxos" },
};
export const SymboleCentral: Story = {
  name: "Symbole central",
  args: { children: <Icon icon={Utensils} />, date: "12 mars 2026" },
};
export const EncreNette: Story = { name: "Encre nette", args: { worn: false } };
export const CoupDeTampon: Story = { name: "Coup de tampon", args: { animate: true, tilt: 2 } };
export const MurDeTampons: Story = {
  name: "Mur de tampons",
  render: () => (
    <div style={{ display: "flex", gap: 24, flexWrap: "wrap", alignItems: "center" }}>
      <Stamp country="Việt Nam" region="Hanoï" date="12 mars 2026" tilt={-3} size={140} />
      <Stamp shape="rect" ink="blue" country="Mexique" region="Puebla" tilt={2} size={170} />
      <Stamp shape="oval" ink="green" country="Maroc" region="Fès" tilt={-1.5} size={180} />
      <Stamp shape="hex" ink="purple" country="Grèce" region="Náxos" tilt={2} size={130} />
    </div>
  ),
};
