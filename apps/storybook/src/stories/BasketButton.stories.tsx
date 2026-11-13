import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, BasketButton } from "@atlas-gourmand/ui";
import { ShoppingBasket } from "lucide-react";
import { Icon } from "../icons";

const meta: Meta<typeof BasketButton> = {
  title: "Explore/BasketButton",
  component: BasketButton,
  parameters: {
    docs: {
      description: {
        component:
          "The basket in the site's header. It opens the shopping list (`BasketDrawer`) from any page, and a small " +
          "vermilion dot counts its **lines** — one per foodstuff, whichever recipes brought it in — so the number " +
          "is what the list shows once it opens.\n\n" +
          "**The dot.** Empty, the basket stands bare. Past nine it reads « 9+ »; its accessible name keeps the exact " +
          "count in words (« Liste de courses, 12 lignes »), and says « vide » when there is none — the dot is a " +
          "counter, not a label, so the name doesn't repeat « 9+ ». The dot is not a button: it " +
          "doesn't count toward the one vermilion button a view allows.\n\n" +
          "**The pulse.** When the count grows — a recipe or an encyclopedia sheet just added to the list — the dot " +
          "pulses once, the stamp's landing made small: scaled down to rest, no bounce, nothing under " +
          "`prefers-reduced-motion`. Not on the first render (a basket filled on a previous visit hasn't just " +
          "changed), not when a line is removed: that is the reader's own gesture.\n\n" +
          "**Wiring.** The icon comes in as a prop (Lucide `ShoppingBasket` through `Icon`): the package ships none. " +
          'Pass `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls` the drawer\'s id.',
      },
    },
  },
  args: { count: 3, icon: <Icon icon={ShoppingBasket} size={20} /> },
};
export default meta;
type Story = StoryObj<typeof BasketButton>;

export const Filled: Story = { name: "A few lines" };

export const Empty: Story = {
  name: "Empty basket",
  args: { count: 0 },
};

export const Many: Story = {
  name: "Past nine",
  args: { count: 14 },
};

export const Pulse: Story = {
  name: "Pulsing on an add",
  parameters: {
    docs: {
      description: {
        story: "Each add pulses the dot; a removal changes the number and nothing else.",
      },
    },
  },
  render: (args) => {
    const [count, setCount] = useState(2);
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <BasketButton {...args} count={count} />
        <Button variant="secondary" onClick={() => setCount((c) => c + 1)}>
          Ajouter un ingrédient
        </Button>
        <Button variant="ghost" onClick={() => setCount((c) => Math.max(0, c - 1))}>
          En retirer un
        </Button>
      </div>
    );
  },
};
