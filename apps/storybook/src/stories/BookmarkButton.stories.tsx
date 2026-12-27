import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { BookmarkButton, RecipeCard } from "@atlas-gourmand/ui";

const meta: Meta<typeof BookmarkButton> = {
  title: "Recipe/BookmarkButton",
  component: BookmarkButton,
  parameters: {
    docs: {
      description: {
        component:
          "The ribbon bookmark that keeps a recipe among the reader's favorites — over a card's picture, or at the " +
          'head of the recipe\'s page (`variant="page"`, its name beside the ribbon). A toggle: `aria-pressed` ' +
          "says whether it is kept, and its name never changes (« Garder en favori »). The ribbon is Tabler's " +
          "`bookmark`, filled in vermilion once kept — never a second vermilion *button*: it stays secondary.\n\n" +
          "On a `RecipeCard`, pass `favorite` and `onFavorite`: the bookmark sits beside the card's link, never " +
          "inside it (a link can't hold a button), in the top left corner of its picture.",
      },
    },
  },
  render: function Render(args) {
    const [pressed, setPressed] = useState(args.pressed);
    return <BookmarkButton {...args} pressed={pressed} onToggle={() => setPressed((p) => !p)} />;
  },
  args: { pressed: false, onToggle: () => {} },
};
export default meta;
type Story = StoryObj<typeof BookmarkButton>;

export const OnACard: Story = {
  name: "On a card",
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole("button", { name: "Garder en favori" });
    await userEvent.click(button);
    await expect(button).toHaveAttribute("aria-pressed", "true");
  },
};
export const OnThePage: Story = { name: "On the page", args: { variant: "page", pressed: true } };
export const CardWithBookmark: Story = {
  name: "RecipeCard with its bookmark",
  render: function Render() {
    const [kept, setKept] = useState(true);
    return (
      <div style={{ maxWidth: 320 }}>
        <RecipeCard
          title="Phở bò"
          lang="vi"
          countryCode="VN"
          country="Viêt Nam"
          region="Hanoï"
          time="3 h 30"
          imageNote="bol de phở fumant"
          seed="pho-bo"
          href="/fr/recettes/pho-bo"
          favorite={kept}
          onFavorite={() => setKept((k) => !k)}
        />
      </div>
    );
  },
  // In the picture's top left corner, taking no room of its own: what follows the card touches it.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const card = canvas.getByRole("link").getBoundingClientRect();
    const button = canvas.getByRole("button", { name: "Garder en favori" });
    const ribbon = button.getBoundingClientRect();
    await expect(ribbon.left - card.left).toBeCloseTo(10, 0);
    await expect(ribbon.top - card.top).toBeCloseTo(10, 0);
    await expect(button.parentElement!.getBoundingClientRect().height).toBeCloseTo(card.height, 0);
  },
};
