import type { Meta, StoryObj } from "@storybook/react-vite";
import { RangeMap } from "@atlas-gourmand/ui";

const meta: Meta<typeof RangeMap> = {
  title: "Map/RangeMap",
  component: RangeMap,
  parameters: {
    docs: {
      description: {
        component:
          "**Where something comes from, and where it lives** — a herb's wild range and the lands that grow it, " +
          "the country a utensil is used in every day. The geography section of an encyclopedia sheet.\n\n" +
          "**A range, not a list of countries.** Each area is drawn loosely in degrees (`[lon, lat]`, 8 to 16 points, " +
          "never across the antimeridian) and washed onto the map like watercolor: it spills over borders and onto the " +
          "sea, its edge is a **blur**, never a line. The wash lies **over the countries and the graticule** — inside an " +
          "area the borders and the grid only show through faintly, outside it they're crisp. That is the one case where " +
          "something is drawn over the graticule.\n\n" +
          "**The same paper as `AtlasMap` and `Waypoint`** (`map/sheet.tsx`): folds, crumple and yellowing, under the " +
          "pasted-objects rule — the wash's translucency belongs to that map paper and goes nowhere else. Outlines come " +
          "from `@atlas-gourmand/ui/world-map`; without it, the areas still land in the right place, on the bare grid.\n\n" +
          "**Inks**: green for the origin, then teal (grown, used), rust, purple — by position unless `ink` says otherwise. " +
          "**The legend names every area** in the page's language (« Origine : Mexique, Amérique centrale, Caraïbes »): the map itself " +
          'is decorative. **Framing**: `frame="fit"` (default) opens a window around the areas; `frame="world"` keeps the ' +
          "journal's whole-world crop, for a range that spans continents.\n\n" +
          "**Seed**: `seed` is the sheet's stable key (an ingredient's ref, a utensil's id) and the only input of the " +
          "folds and the crumple, so the sheet is the same in every language. Without it the area labels seed the paper — " +
          "and a translated legend would refold it.",
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof RangeMap>;

export const World: Story = {
  name: "Across continents (ngò gai)",
  args: {
    frame: "world",
    areas: [
      {
        id: "origin",
        label: "Origine : Mexique, Amérique centrale, Caraïbes",
        points: [
          [-106, 22],
          [-98, 25],
          [-90, 23],
          [-82, 25],
          [-74, 22],
          [-64, 19],
          [-59, 13],
          [-52, 7],
          [-49, 0],
          [-56, -7],
          [-68, -11],
          [-77, -6],
          [-80, 1],
          [-84, 8],
          [-91, 13],
          [-99, 16],
        ],
      },
      {
        id: "grown",
        label: "Cultivée : Việt Nam, Thaïlande, Laos, Cambodge, Inde du Nord-Est",
        points: [
          [88, 27.5],
          [95, 29],
          [101, 25.5],
          [107, 23],
          [110, 19],
          [109.5, 12],
          [106.5, 8.5],
          [104, 1.5],
          [100.5, 3],
          [98.5, 9],
          [96.5, 15],
          [93, 20.5],
          [89.5, 22.5],
        ],
      },
    ],
  },
  render: (args) => (
    <div style={{ maxWidth: 640 }}>
      <RangeMap {...args} />
    </div>
  ),
};

export const Region: Story = {
  name: "Fitted on a region (huad)",
  args: {
    areas: [
      {
        id: "daily",
        label: "Usage quotidien : Laos, nord et nord-est de la Thaïlande",
        points: [
          [98.1, 20.4],
          [100, 22.4],
          [102.4, 22.4],
          [104.8, 20.2],
          [106.8, 17.2],
          [106.3, 14.6],
          [105.4, 14],
          [103, 14.3],
          [101, 15],
          [99.4, 16],
          [98.2, 18],
        ],
      },
      {
        id: "also",
        label: "Aussi : régions voisines du Myanmar, du Cambodge et du Việt Nam",
        points: [
          [96.3, 22.6],
          [99, 24.6],
          [103, 23.6],
          [105.6, 22.7],
          [107.6, 19.6],
          [108.1, 15.2],
          [106.6, 12.7],
          [103, 12.6],
          [100, 13.7],
          [98.1, 15.6],
          [96.9, 18.6],
        ],
      },
    ],
  },
  render: (args) => (
    <div style={{ maxWidth: 520 }}>
      <RangeMap {...args} />
    </div>
  ),
};
