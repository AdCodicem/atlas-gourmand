import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { RecipeMention } from "@atlas-gourmand/ui";
import phoBo from "../assets/photos/dishes/pho-bo.jpg";

const meta: Meta<typeof RecipeMention> = {
  title: "Recipe/RecipeMention",
  component: RecipeMention,
  parameters: {
    docs: {
      description: {
        component:
          "**A recipe cited from another page** — the « Dans le carnet » block of an ingredient's or a utensil's sheet.\n\n" +
          "Smaller than `RecipeCard`, and **without its stamp**: here the recipe is a reference, not a destination. " +
          "The country in small capitals, the dish **in its own language** with its diacritics (`lang` marks it), " +
          "and one line that says **the role the thing plays in that recipe** — « L'herbe principale, pilée avec " +
          "l'ail et l'oignon », « Sur le plateau d'herbes, avec le basilic thaï ». That line is what makes a list of " +
          "mentions worth reading: never leave it generic.\n\n" +
          "**Order on a sheet**: from the recipes where the thing is indispensable to those where it is a garnish, " +
          "from varied countries — it tells the thing's journey. Three at most, then a « Voir les N recettes » link " +
          "to Explore. In a column they stack; on a phone they go into a `Carousel`.\n\n" +
          "The picture is shown flat, like `RecipeCard`'s thumbnail; without one, the striped « [croquis : …] » placeholder " +
          "— in the reader's language, from the `ui` catalog (`recipeMention.placeholder`: “[sketch: …]” in English). " +
          "The title, the country and the role are content, in the page's language.",
      },
    },
  },
  args: {
    title: "Phở bò",
    lang: "vi",
    country: "Việt Nam",
    note: "Sur le plateau d'herbes, avec le basilic thaï.",
    image: { src: phoBo, width: 1280, height: 885 },
    imageAlt: "Bol de phở fumant, herbes à part",
    href: "#",
  },
};
export default meta;
type Story = StoryObj<typeof RecipeMention>;

export const Default: Story = {
  render: (args) => (
    <div style={{ maxWidth: 420 }}>
      <RecipeMention {...args} />
    </div>
  ),
  // The picture carries its size: the thumbnail stays square all the same.
  play: async ({ canvasElement }) => {
    const thumb = within(canvasElement).getByRole("img", { name: /phở fumant/ });
    await expect(thumb.offsetHeight).toBe(thumb.offsetWidth);
  },
};

export const Placeholder: Story = {
  name: "Without a picture",
  args: {
    title: "Recaíto",
    lang: "es",
    country: "Porto Rico",
    note: "L'herbe principale, pilée avec l'ail et l'oignon.",
    image: undefined,
    imageNote: "recaíto au mortier",
  },
  render: (args) => (
    <div style={{ maxWidth: 420 }}>
      <RecipeMention {...args} />
    </div>
  ),
};
