import type { Meta, StoryObj } from "@storybook/react-vite";
import { StoryCard } from "@atlas-gourmand/ui";
import { NotebookPen } from "lucide-react";
import { Icon } from "../icons";

const RECIT =
  "J'ai goûté ce phở un matin de brume, rue Bát Đàn. La patronne servait depuis 4 h du matin, " +
  "le bouillon fumait plus que le trottoir — et personne ne parlait : on écoutait la soupe.";

const meta: Meta<typeof StoryCard> = {
  title: "Recette/StoryCard",
  component: StoryCard,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Une feuille arrachée du carnet, posée à côté de la recette : bords déchirés, papier " +
          "légèrement chiffonné, réglure sous un récit écrit à la main. Récit à la 1re personne, " +
          "tutoiement, anecdotes sensorielles — ce qu'on note sur place, pas une fiche produit. " +
          "Deux à quatre phrases : au-delà, passer `hand={false}` pour repasser en Lora italique, " +
          "plus confortable sur la longueur.\n\n" +
          "Objet « collé dans le carnet » au même titre que le Polaroid : il s'incline (`tilt`, " +
          "déterministe par défaut) et accepte une fixation (`attach`) — scotch, agrafe, punaise, " +
          "ou trombone pincé sur le bord de la feuille, qui en dépasse d'un tiers. La déchirure, les plis et " +
          "l'inclinaison dérivent d'une graine tirée du titre et du lieu — la même note se froisse " +
          "toujours pareil, jamais d'aléatoire d'un rendu à l'autre.\n\n" +
          "Le froissage relève, comme les fixations, de la règle des objets collés : seule la " +
          "matière photoréaliste d'un objet collé dans le carnet échappe à « pas de dégradés, pas " +
          "de transparence » — ici un éclairage SVG multiplié sur le papier. Il ne s'étend jamais " +
          "à une surface d'UI, et disparaît sous `prefers-contrast: more` ; la déchirure, elle, reste.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 560, padding: "20px 0" }}>
        <Story />
      </div>
    ),
  ],
  args: {
    icon: <Icon icon={NotebookPen} size={22} />,
    place: "Hà Nội, mars 2026",
    children: RECIT,
  },
};
export default meta;
type Story = StoryObj<typeof StoryCard>;

export const CarnetDeRoute: Story = { name: "Carnet de route" };

export const Scotchee: Story = {
  name: "Scotchée dans la page",
  args: { attach: "tape", tilt: -1.5 },
};

export const AuTrombone: Story = {
  name: "Pincée d'un trombone",
  args: { attach: "paperclip", tilt: 1 },
};

export const Chiffonnee: Story = {
  name: "Reprise plusieurs fois",
  args: { crumple: "heavy", attach: "staple", attachAt: "corners" },
};

export const RecitLong: Story = {
  name: "Récit long (Lora italique)",
  args: {
    hand: false,
    title: "Ce que j'ai appris là-bas",
    place: "Fès, novembre 2025",
    children:
      "Le premier tajine que j'ai vu cuire ne mijotait pas sur un feu, mais sous un tas de braises " +
      "qu'un gamin remuait toutes les dix minutes avec une tige de fer. On m'a expliqué que la " +
      "chaleur devait venir du dessus autant que du dessous, sinon la viande sèche avant que les " +
      "coings ne fondent. J'ai noté la proportion d'eau — presque rien, deux verres — et surtout " +
      "cette manière de ne jamais soulever le couvercle avant la fin.",
  },
};

export const SansSignature: Story = { name: "Sans signature", args: { place: undefined } };

export const PapierLisse: Story = {
  name: "Papier lisse",
  args: { crumple: false, tilt: 0 },
};

export const EnColonneEtroite: Story = {
  name: "En colonne étroite (300px)",
  parameters: {
    docs: {
      description: {
        story:
          "Le composant suit son conteneur, pas le viewport : sous 380px il resserre le titre et " +
          "la réglure. Les dents de la déchirure s'étirent avec la largeur, jamais leur morsure.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 300, padding: "20px 0" }}>
        <Story />
      </div>
    ),
  ],
};
