import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
  demoBasket,
  basketEntry,
  BasketDrawer,
  Button,
  BasketButton,
  DEMO_PANTRY,
  removeFromBasket,
  type BasketLine,
  type Ingredient,
} from "@atlas-gourmand/ui";
import { ShoppingBasket } from "lucide-react";
import { Icon } from "../icons";

const opts = { pantry: DEMO_PANTRY };

/** The phở, for 4 — as it comes out of the recipe page. */
const PHO: Ingredient[] = [
  { ref: "banh-pho-noodles", qty: 400, unit: "g" },
  { ref: "beef-shank", qty: 300, unit: "g", prep: "à trancher fin" },
  { ref: "ginger", qty: 60, unit: "g" },
  { ref: "star-anise", qty: 3 },
  { ref: "fish-sauce", qty: 3, unit: "tbsp" },
  { ref: "lime", qty: 2 },
];

/** A ceviche: three foodstuffs in common with the phở. */
const CEVICHE: Ingredient[] = [
  { ref: "lime", qty: 8 },
  { ref: "onion", qty: 1, prep: "en fines lamelles" },
  { ref: "ginger", qty: 0.02, unit: "kg" },
  { ref: "birds-eye-chili", qty: 2, note: "le plus rouge" },
];

/** A header, a page, the basket button and its drawer — everything the site wires, held here. */
function Demo({ start }: { start: BasketLine[] }) {
  const [basket, setBasket] = useState(start);
  const [checked, setChecked] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  return (
    <div style={{ minHeight: 480, background: "var(--surface-page)" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "8px 16px",
          borderBottom: "var(--border-dashed)",
        }}
      >
        <span style={{ font: "600 20px var(--font-display)" }}>Atlas Gourmand</span>
        <BasketButton
          count={basket.length}
          icon={<Icon icon={ShoppingBasket} size={20} />}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls="story-basket"
          onClick={() => setOpen((o) => !o)}
        />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, padding: 16 }}>
        <Button
          variant="secondary"
          onClick={() => setBasket((b) => demoBasket(PHO, opts, b.map(basketEntry)))}
        >
          Ajouter le phở
        </Button>
        <Button
          variant="secondary"
          onClick={() => setBasket((b) => demoBasket(CEVICHE, opts, b.map(basketEntry)))}
        >
          Ajouter le ceviche
        </Button>
      </div>
      <BasketDrawer
        id="story-basket"
        open={open}
        onClose={() => setOpen(false)}
        items={basket}
        checked={checked}
        onChange={setChecked}
        onRemove={(ref) => setBasket((b) => removeFromBasket(b, ref))}
        onClear={() => setBasket([])}
        onShop={() => setOpen(false)}
      />
    </div>
  );
}

const meta: Meta<typeof BasketDrawer> = {
  title: "Explore/BasketDrawer",
  component: BasketDrawer,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "The shopping list, within reach of any page: a strip of page paper that comes in from the right " +
          "when the header's `BasketButton` is pressed, full height, 400 px wide — the whole width on a phone.\n\n" +
          "**What's in it.** The whole `ShoppingList`, with all its props: checking off, removing a line, " +
          "« tout effacer », the quick look at the lines that have a sheet. The drawer only renders the list " +
          "while it is open, so give it `checked` and `onChange` — held by the parent, the checks survive a " +
          "closing, and agree with any other place the list shows (the profile, in the mockup).\n\n" +
          "**No scrim.** Paper is opaque: the page behind keeps its look, the strip stands out by its dashed " +
          "edge and the shadow of paper laid down. It comes in with a fade and a 4 px slide, nothing under " +
          "`prefers-reduced-motion`.\n\n" +
          "**A modal dialog.** Focus goes into it on opening, stays there, and goes back to the basket button on " +
          "closing. Escape, the cross (« Fermer la liste ») or a press anywhere outside close it; Escape first " +
          "puts back a card a line has out. The page stops scrolling while it is open. In the mockup, changing " +
          "page puts it away — a sheet opened from one of its lines is read without the list over it.\n\n" +
          "**To the shopping page.** With `shopHref` (or `onShop` alone), « Faire les courses » sits under the " +
          "title: a link to the page that walks the same basket through the visitor's store, aisle by aisle " +
          "(`AisleRoute`), `onShop` putting the drawer away first. The drawer itself stays a flat list.\n\n" +
          "**While the list can't show.** `status` is drawn in its place — the site's drawer says the list is " +
          "on its way while its words come, or that they couldn't, with a retry (the frame's `HeaderBasket`).",
      },
    },
  },
  args: { open: false, onClose: () => {}, items: [] },
};
export default meta;
type Story = StoryObj<typeof BasketDrawer>;

export const FromTheBasket: Story = {
  name: "From the basket button",
  render: () => <Demo start={demoBasket(PHO, opts)} />,
  // Keyboard: the drawer takes the focus and, closed, gives it back to the basket. (Escape is
  // the browser's own on a modal dialog: a scripted key can't press it, the cross stands in.)
  play: async ({ canvasElement }) => {
    const basket = within(canvasElement).getByRole("button", { name: /^Liste de courses/ });
    basket.focus();
    await userEvent.keyboard("{Enter}");
    const drawer = await within(document.body).findByRole("dialog");
    await waitFor(() => expect(drawer.contains(document.activeElement)).toBe(true));
    within(drawer)
      .getByRole("button", { name: /Fermer/ })
      .focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(basket).toHaveFocus());
  },
};

export const EmptyBasket: Story = {
  name: "Empty basket",
  parameters: {
    docs: {
      description: {
        story: "The basket stands bare; the drawer still opens, on the list's empty state.",
      },
    },
  },
  render: () => <Demo start={[]} />,
};
