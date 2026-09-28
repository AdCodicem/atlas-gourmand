import type { Meta, StoryObj } from "@storybook/react-vite";
import { ExplorerBadge } from "@atlas-gourmand/ui";

const meta: Meta<typeof ExplorerBadge> = {
  title: "Explore/ExplorerBadge",
  component: ExplorerBadge,
  parameters: {
    docs: {
      description: {
        component:
          "Gamification badge for the personal journal: one stamp per explored country, a dotted « ? » circle otherwise.\n\n" +
          "The badge takes its cell's width, capped at 132px: in a tight grid (a stamp journal on a " +
          "phone) it shrinks along with the stamp, and the captions tighten below 104px.",
      },
    },
  },
  args: { countryCode: "VN", country: "Việt Nam", region: "Hanoï", count: 4 },
};
export default meta;
type Story = StoryObj<typeof ExplorerBadge>;

export const Explored: Story = {};
export const ToExplore: Story = {
  name: "To explore",
  args: { countryCode: "PE", country: "Pérou", explored: false },
};
export const BadgeWall: Story = {
  name: "Badge wall",
  render: () => (
    <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
      <ExplorerBadge countryCode="VN" country="Việt Nam" region="Hanoï" count={4} />
      <ExplorerBadge
        countryCode="MX"
        country="Mexique"
        region="Puebla"
        count={2}
        ink="purple"
        shape="hex"
      />
      <ExplorerBadge
        countryCode="MA"
        country="Maroc"
        region="Fès"
        count={1}
        ink="green"
        shape="oval"
      />
      <ExplorerBadge countryCode="PE" country="Pérou" explored={false} />
    </div>
  ),
};
