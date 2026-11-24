import type { Meta, StoryObj } from "@storybook/react-vite";
import { Carousel, RecipeMention } from "@atlas-gourmand/ui";
import phoBo from "../assets/photos/dishes/pho-bo.jpg";

const meta: Meta<typeof Carousel> = {
  title: "Core/Carousel",
  component: Carousel,
  parameters: {
    docs: {
      description: {
        component:
          "**Cards that scroll sideways** — one card in view, the next one peeking in to invite the gesture.\n\n" +
          "**Stops**: the first card rests on the left edge, the last on the right edge, the ones between are " +
          "**centered**, so the middle card is never under the fade. Finger, arrows and dots land on the same stops.\n\n" +
          "**Controls**: round arrows level with the cards, gone at either end; dots beneath (decorative — the position " +
          "is announced in words, « 2 sur 3 », “2 of 3” on an English page); no scrollbar. The strip **fades out** on whichever side still has cards: " +
          "a card cut by the edge dissolves into the paper instead of stopping short. No autoplay; smooth scrolling " +
          "yields to `prefers-reduced-motion`.\n\n" +
          "**Stacked or not is the screen's call** (`stacked`): stacked cards in a side column and a full-width " +
          "carousel on a phone are a layout decision, not a container width — the site switches at 768px.\n\n" +
          "**Labels**: name the strip (`label`), and give the arrows labels that agree with what they move through — " +
          "« Recette précédente », « Ustensile suivant ». Left out, they read « Précédent » / « Suivant » " +
          "(“Previous” / “Next”), the strip is a « carrousel » (“carousel”) and its position « 2 sur 3 » — all " +
          "from the catalog (`carousel.*`), in the page's language; `position` writes another one.",
      },
    },
  },
  args: {
    label: "Recettes avec du ngò gai",
    prevLabel: "Recette précédente",
    nextLabel: "Recette suivante",
  },
};
export default meta;
type Story = StoryObj<typeof Carousel>;

const recipes = [
  <RecipeMention
    key="recaito"
    title="Recaíto"
    lang="es"
    country="Porto Rico"
    note="L'herbe principale, pilée avec l'ail et l'oignon."
    onClick={() => {}}
  />,
  <RecipeMention
    key="chadon-beni"
    title="Sauce chadon beni"
    country="Trinité-et-Tobago"
    note="Mixée crue, sur les doubles du matin."
    onClick={() => {}}
  />,
  <RecipeMention
    key="pho-bo"
    title="Phở bò"
    lang="vi"
    country="Việt Nam"
    note="Sur le plateau d'herbes, avec le basilic thaï."
    image={phoBo}
    onClick={() => {}}
  />,
];

export const Strip: Story = {
  name: "Carousel (phone width)",
  render: (args) => (
    <div style={{ maxWidth: 380 }}>
      <Carousel {...args}>{recipes}</Carousel>
    </div>
  ),
};

export const Stacked: Story = {
  name: "Stacked (side column)",
  args: { stacked: true },
  render: (args) => (
    <div style={{ maxWidth: 420 }}>
      <Carousel {...args}>{recipes}</Carousel>
    </div>
  ),
};
