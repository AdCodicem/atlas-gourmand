import type { Meta, StoryObj } from "@storybook/react-vite";
import { Waypoint } from "@atlas-gourmand/ui";
import { TERROIRS } from "@atlas-gourmand/site/content";

const meta: Meta<typeof Waypoint> = {
  title: "Recipe/Waypoint",
  component: Waypoint,
  parameters: {
    docs: {
      description: {
        component:
          "A recipe's waypoint: **where this dish is eaten**. A vignette of the world map framed on the place, " +
          "the pushpin stuck at its real coordinates — leaning at the angle the place's seed gives it, `angle` to force it —, and below it the reading — the city, the country, the latitude and longitude " +
          "in degrees and minutes, the way you'd jot them down in a travel journal.\n\n" +
          "Its natural place is the recipe page, at the top of the side column or below the story: it's what answers " +
          '"where does this come from". Clickable (`onClick` or `href`), it opens `AtlasMap` at the same spot — that\'s its normal use.\n\n' +
          "**The same map as the world map**: sheet, eight-panel fold, light crumple and pushpin are shared with `AtlasMap` " +
          "(`map/sheet.module.css`), the way Input and Select share `field.module.css`. The geography therefore also comes from " +
          "`@atlas-gourmand/ui/world-map`; without that import, the vignette shows the grid and the pin stays accurate. " +
          "It draws only the countries across its frame's width, each one whole and from top to bottom — its reading can stretch it taller —: " +
          "a recipe page carries a dozen outlines, not the world's 234. A page can carry those alone and import no map: " +
          "`waypointOutlines` (from `@atlas-gourmand/ui/world-map`, where the page is built) picks the ones a waypoint with the same " +
          "`countryCode`, `lat`, `lon`, `frame` and `ratio` draws — plain data — and `outlines` hands them over; the vignette then draws " +
          "exactly what it draws from the registry (the site's recipe pages; these stories read the registry). The country takes the pin's ink (`ink`) there, not its own: the vignette shows only one place, it doesn't need to situate it in a colored atlas. " +
          "Paper and pushpin fall under the same rule as on the world map — the photoreal material of an object pasted into the journal, never a UI surface — " +
          "and the paper's wear likewise fades out under `prefers-contrast: more`.\n\n" +
          '**Framing**: `frame="region"` (default) opens a window around the place, wide enough for the coastline ' +
          'to stay legible; `frame="country"` pulls back to the whole country — useful when the place alone means nothing.\n\n' +
          "**Languages and seed**: the reading is written in the page's language — « 98°12′O » in French, “98°12′W” in English — " +
          "and the eyebrow defaults to the catalog's « D'où ça vient » (“Where it comes from”). Without `country`, the name is " +
          "`countryLabel(code, locale)`'s: Natural Earth in French, CLDR in English. `seed` — the recipe's id — is the only input " +
          "of the folds, the crumple and the pin's lean: the vignette is the same in every language, and its pin leans as the " +
          "recipe's own pin does on `AtlasMap`. Without it, the place and the country as written seed them.\n\n" +
          "**Voice**: the place keeps its language and diacritics (« Hanoï », « Náxos », « Hồ Chí Minh-Ville »). " +
          "The eyebrow is the only uppercase text — it's a small label, `--tracking-label`. " +
          "`note` is the handwritten aside, impersonal (ADR 0014): what the place is to the dish, checked like the story's facts " +
          "— « rue Bát Đàn, dans le vieux quartier : une adresse de phở connue pour sa file d'attente du matin ».\n\n" +
          "**Responsive**: like every component, it follows its *container*. In a narrow column the vignette sits above " +
          "the reading; from 420px wide, it moves to the left and the reading lines up beside it — as tall as the reading, " +
          "the map showing more above and below, never past twice as tall as wide; the graticule runs over all of it.\n\n" +
          "**Subdivisions and terroirs** (ADR 0016): in a detailed country the vignette draws its regions' and departments' " +
          "boundaries (`borders`, or the `@atlas-gourmand/ui/subdivisions` registry), and `terroir` washes the place's " +
          "area in the pin's ink.",
      },
    },
  },
  args: {
    place: "Hanoï",
    countryCode: "VN",
    country: "Việt Nam",
    lat: 21.03,
    lon: 105.85,
  },
};
export default meta;
type Story = StoryObj<typeof Waypoint>;

export const Default: Story = {
  render: (args) => (
    <div style={{ maxWidth: 520 }}>
      <Waypoint {...args} />
    </div>
  ),
};

export const SideColumn: Story = {
  name: "In a side column",
  parameters: {
    docs: {
      description: {
        story:
          "In a 300px column: the vignette moves above the reading. Same component, same code — " +
          "the container's width decides.",
      },
    },
  },
  render: (args) => (
    <div style={{ width: 300 }}>
      <Waypoint {...args} ink="red" note="le trottoir de la rue Bát Đàn, 6 h du matin" />
    </div>
  ),
};

export const CountryFrame: Story = {
  name: "Framed on the country",
  render: (args) => (
    <div style={{ maxWidth: 520 }}>
      <Waypoint
        {...args}
        frame="country"
        place="Náxos"
        countryCode="GR"
        country="Grèce"
        lat={37.1}
        lon={25.53}
        ink="blue"
      />
    </div>
  ),
};

export const Terroir: Story = {
  name: "A terroir in a detailed country",
  parameters: {
    docs: {
      description: {
        story:
          "In a detailed country the vignette draws the boundaries of its regions and, finer, of its departments " +
          "(`@atlas-gourmand/ui/subdivisions`; a page carries the lines across its frame alone, `waypointBorders` → " +
          "`borders`). A place that is an area rather than a town has its terroir washed in the pin's ink (`terroir`, " +
          "8 to 16 points researched for the recipe); no department is tinted. A town — Hanoi — stays a pin alone.",
      },
    },
  },
  render: (args) => (
    <div style={{ maxWidth: 520 }}>
      <Waypoint
        {...args}
        place="Avesnois"
        countryCode="FR"
        country="France"
        lat={50.1358}
        lon={3.7617}
        ink="rust"
        terroir={TERROIRS["FR|avesnois"]}
      />
    </div>
  ),
};

export const Clickable: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "With `onClick` (or `href`), the waypoint becomes a real target: it lifts on hover like a journal " +
          "card, and leads to the world map opened on this place.",
      },
    },
  },
  render: (args) => (
    <div style={{ maxWidth: 520 }}>
      <Waypoint
        {...args}
        place="Puebla"
        countryCode="MX"
        country="Mexique"
        lat={19.04}
        lon={-98.2}
        ink="purple"
        note="le marché couvert, un dimanche de novembre"
        onClick={() => {}}
      />
    </div>
  ),
};

export const NoReading: Story = {
  name: "No reading or eyebrow",
  render: (args) => (
    <div style={{ maxWidth: 420 }}>
      <Waypoint
        {...args}
        eyebrow=""
        coords={false}
        place="Lima"
        countryCode="PE"
        country="Pérou"
        lat={-12.05}
        lon={-77.04}
      />
    </div>
  ),
};
