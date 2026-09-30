import type { Meta, StoryObj } from "@storybook/react-vite";
import { App } from "./App";

const meta: Meta<typeof App> = {
  title: "Site/Mockup",
  component: App,
  parameters: {
    layout: "fullscreen",
    // One preset per --bp-xs/sm/md/lg breakpoint, to review the mockup exactly
    // where the grids switch.
    viewport: {
      options: {
        mobile: { name: "Phone (375)", styles: { width: "375px", height: "812px" } },
        mobileLg: { name: "Large phone (480)", styles: { width: "480px", height: "900px" } },
        tablet: { name: "Tablet (768)", styles: { width: "768px", height: "1024px" } },
        laptop: { name: "Laptop (1024)", styles: { width: "1024px", height: "820px" } },
        desktop: { name: "Desktop (1280)", styles: { width: "1280px", height: "900px" } },
      },
    },
    docs: {
      description: {
        component:
          "Interactive mockup of the site — Home, Recipe (Phở bò), Map, Explore, Search, Conversions, Profile. " +
          "In-memory navigation through the shared Header (burger menu below 1024px). " +
          "Layout in `site.module.css`: mobile-first, switching at 480 / 768 / 1024 / 1280. " +
          "The Map screen drives `AtlasMap` (the list under the map follows the zoom level); Home shows " +
          "a read-only preview of it, and the recipe page slips the old postcard of the place beside the travel journal " +
          "(`Photo`, held by a paperclip), with the `Waypoint` below. The Conversions screen sets the " +
          "`UnitConverter` over the pantry, above a memo of six tables computed by `convert` — " +
          "French spoons and household measures, a spoon of each foodstuff in grams, the thermostat, " +
          "then American, British and Australian measures; " +
          "the recipe page links to it under its ingredient list.",
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof App>;

export const Mockup: Story = {};
