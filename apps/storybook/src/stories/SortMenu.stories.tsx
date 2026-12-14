import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { SortMenu } from "@atlas-gourmand/ui";
import { Icon } from "../icons";
import { SIGNS } from "@atlas-gourmand/site";

const meta: Meta<typeof SortMenu> = {
  title: "Explore/SortMenu",
  component: SortMenu,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "How the results are sorted. A button says the current order with its sign; it opens a short menu of the " +
          "others, each with the sign of the facet it orders by, the current one checked. A menu rather than a " +
          "native select, so the signs come along.\n\n" +
          "**Orders.** Pertinence (Tabler's target), Rapidité (the clock), Facilité (the chef's hat), Budget (the " +
          "coin), Découverte (the compass: what you haven't cooked, from countries you haven't tasted, first).\n\n" +
          "**Keyboard.** Arrows move, Enter picks, Escape or a click outside puts it away, focus back on the " +
          "button. `wide` fills half of a phone's sticky toolbar and keeps « Trier » for screen readers only.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ display: "flex", justifyContent: "flex-end", minHeight: 300 }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof SortMenu>;

const OPTIONS = [
  { value: "relevance", label: "Pertinence", icon: <Icon icon={SIGNS.relevance} /> },
  { value: "quick", label: "Rapidité", icon: <Icon icon={SIGNS.total} /> },
  { value: "easy", label: "Facilité", icon: <Icon icon={SIGNS.ease} /> },
  { value: "cheap", label: "Budget", icon: <Icon icon={SIGNS.cost} /> },
  { value: "discovery", label: "Découverte", icon: <Icon icon={SIGNS.discovery} /> },
];

export const Interactive: Story = {
  render: function Interactive() {
    const [v, setV] = useState("relevance");
    return <SortMenu options={OPTIONS} value={v} onChange={setV} />;
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: /Trier/ }));
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(c.getByRole("button", { name: "Trier Rapidité" })).toBeInTheDocument();
  },
};

export const Wide: Story = {
  name: "Wide (phone toolbar)",
  decorators: [
    (Story) => (
      <div style={{ width: 170, minHeight: 300 }}>
        <Story />
      </div>
    ),
  ],
  args: { options: OPTIONS, value: "discovery", onChange: () => {}, wide: true },
};
