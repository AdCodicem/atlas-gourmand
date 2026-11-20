import type { Meta, StoryObj } from "@storybook/react-vite";
import { FacetMap } from "@atlas-gourmand/ui";

const meta: Meta<typeof FacetMap> = {
  title: "Map/FacetMap",
  component: FacetMap,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Where the search goes, under « Pays et région »: a vignette of the map sheet (the same paper as " +
          "`AtlasMap` and `Waypoint`), the countries kept tinted each in its own ink (`countryInk`, hashed from the " +
          "ISO code), a pin on each region ticked. The camera eases onto what is kept — the whole world while " +
          "nothing is.\n\n" +
          "**It reads, it doesn't click**: the boxes above are where you choose. Its accessible name says what it " +
          "shows (« Carte : Thaïlande, Isan ») — written by the page, in its language: the vignette writes no word of its own.\n\n" +
          "**Seed**: without `seed` the paper folds after the codes of the countries kept (the same in every language), " +
          "so it refolds as the selection changes; a `seed` holds it still. Each pin leans by its own `id`.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 296 }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof FacetMap>;

export const World: Story = { args: { countries: [], label: "Carte : le monde entier" } };

export const Countries: Story = {
  args: { countries: ["VN", "TH", "LA"], label: "Carte : Việt Nam, Thaïlande, Laos" },
};

export const Regions: Story = {
  args: {
    countries: ["TH"],
    pins: [
      { id: "r:TH|isan", lat: 16.43, lon: 102.83 },
      { id: "r:TH|bangkok", lat: 13.75, lon: 100.5 },
    ],
    label: "Carte : Isan, Bangkok",
  },
};
