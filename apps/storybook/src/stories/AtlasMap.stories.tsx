import { expect, within } from "storybook/test";
import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { AtlasMap, Tag, type AtlasView } from "@atlas-gourmand/ui";
import { IconWorld } from "@tabler/icons-react";
import { Icon } from "../icons";
import { tagSign } from "@atlas-gourmand/site";
import { contentOf } from "@atlas-gourmand/site/content";

/** The journal's places, as the French content writes them — a story's args stay French. */
const { places } = contentOf("fr");

const meta: Meta<typeof AtlasMap> = {
  title: "Map/AtlasMap",
  component: AtlasMap,
  parameters: {
    docs: {
      description: {
        component:
          "The journal's world map — the road map you unfold on the table to find out where the recipes come from. " +
          "Four levels, one rung per click: **the whole world › a continent › a country › a region**. " +
          "Recipes are pinned at their real coordinates; every country that holds at least one takes ITS OWN ink among " +
          "the journal's nine, drawn from its ISO code — stable from one session to the next, and the map reads like a colored atlas.\n\n" +
          "**Geography**: Natural Earth 1:50m borders (public domain), projected in Natural Earth I — curved meridians, " +
          "pinched poles, true proportions: the projection of paper atlases. The outlines are only loaded if the app " +
          "imports `@atlas-gourmand/ui/world-map` (~185 KB, opt-in like `country-maps`); without that import the map shrinks to its " +
          "grid, but the pins stay in place — the projection doesn't depend on the outlines.\n\n" +
          "**Pins**: a real office pushpin — domed head catching the light at the top left, needle, " +
          "contact shadow at its foot — stuck in crooked at an angle drawn from the recipe (±8°, `angle` to force it) and pivoting " +
          "around its point: it's the hand that pushed at a slant, the place hasn't moved. The name reads at the end of a dotted " +
          "leader — the brand's \"itinerary\" dotted line —, **written in marker**: it's an annotation added by " +
          "hand on the map, not a UI label. Two recipes too close together at the current scale make a single " +
          "pin, with a count (`+2`): a click goes down one rung and separates them. At the last level grouping stops, " +
          "and the click calls `onSelectPlace`. Each recipe can carry its own ink among the journal's nine.\n\n" +
          "**Photo pin**: a flagged recipe (`photo`) is held by a memo clip that grips its vignette above " +
          "the pin — photo and clip lean at the same angle, around the same point. The vignette only appears at the levels where " +
          "the pin stands for that one recipe alone: at world or continent level, a pin stands for a whole country, and a photo there " +
          "would lie about what a click will open. `photo` takes the image URL, or `true` for the journal's striped placeholder.\n\n" +
          "**Reference lines**: meridians and parallels run OVER the land, as dotted faded ink, and tighten with the zoom " +
          "(30° at world level, down to one degree on a region); the sheet's edges carry the graduations — meridians along the top, " +
          "parallels on the right —, and a compass rose is printed in the bottom-left corner, which they leave free: " +
          "it follows the sheet's width, never the zoom: a big map carries a big rose, " +
          "but zooming into a country doesn't make it grow.\n\n" +
          "**Control**: left to itself the map navigates on its own (`defaultView`); if the screen wants to take the helm, " +
          "it passes `view` and listens to `onViewChange` — the built-in breadcrumb works in both cases, and is turned off with `crumbs={false}`.\n\n" +
          "**Paper**: the map is folded in eight — three vertical folds, one horizontal, offset by the seed, " +
          "each catching the light on one side and shadow on the other — and lightly crumpled between its folds: the " +
          '`feTurbulence` relief lit at a grazing angle, like StoryCard\'s. `wear="heavy"` deepens the folds a little, presses ' +
          "the crumple harder and adds the rubbed corners of a map that has really traveled — without ever laying a grid over the geography. " +
          "On a narrow sheet, light wear drops the folds: they are drawn in pixels, their stroke doesn't shrink " +
          "with the map, and a vignette would end up barred by them. Like the fasteners and StoryCard's crumple, this paper " +
          "falls under the pasted-objects rule: only the photoreal material of an object laid in the journal escapes " +
          '"no gradients, no transparency", never a UI surface — the pushpins and the memo clip fall under it ' +
          "as fasteners. All the paper's wear fades out under `prefers-contrast: more`.\n\n" +
          "**Responsive**: the map follows its *container*, not the window. Wide, it stretches (1.95); " +
          "medium, it switches to 16/9; narrow, it becomes a 4/3 and drops the labels to keep only the pins.\n\n" +
          "**Voice**: dish names keep their language and diacritics on the labels; " +
          "level labels are in sentence case (« Amériques », « Viêt Nam »), never uppercase — " +
          "uppercase is reserved for stamps.\n\n" +
          "**Languages**: what the map writes itself comes from the `map` catalog — the breadcrumb (« Monde », the continents), " +
          "the pins' names, the recipes left out, the graduations' letters (30°O in French, 30°W in English). A country is named " +
          "by its places (`country`), else by `countryLabel(code, locale)`: Natural Earth in French, CLDR in English. " +
          "`seed` is the only input of the paper (folds, crumple) and each pin leans by its place's `id`, so the map is the same " +
          "sheet in every language. **A detailed country** (France, with `@atlas-gourmand/ui/subdivisions`) goes down its " +
          "own rungs — region, then department — their boundaries drawn at every one, and a recipe whose place is an area " +
          "has its terroir washed in its ink from the country's rung (ADR 0016). A region is keyed by its places' `regionId` when they carry one: the views the map emits " +
          "carry it too, and a view kept across a change of language still opens the region, named as the places now write it." +
          "\n\n**Read-only** (`readOnly`, `ReadOnly`): a map to look at, not to drive — the home page's, on the world, " +
          "beside a link to the map's own page. Its pins are marks, not buttons (their labels read as the map's text), its " +
          "countries answer no click, and it carries no breadcrumb; `view` still frames it." +
          "\n\n**Accessibility.** A pin's name begins with the label written on the map (« Việt Nam, 6 recettes »); « +5 » is a counter, not a label, and the name gives the count in words — on a read-only mark too, whose « +5 » is hidden and whose count is read in words. A recipe's pin, which picks its recipe rather than opening a rung, says whether it is picked (`aria-pressed`); a dish's label carries its place's `lang` where its name isn't the reader's (« Laab ngua », `lo-Latn`). The drawn pin is 18 × 24, and its hit area reaches 24 px with an `::after` without growing the drawing. Where pins crowd (a region's recipes), the host lists the same recipes beside the map, as the Map screen does. The focus ring goes on the drawing and its label, not on the button's box.",
      },
    },
  },
  args: { places },
};
export default meta;
type Story = StoryObj<typeof AtlasMap>;

export const World: Story = {
  name: "The whole world",
  args: { seed: "world" },
};

export const Continent: Story = {
  args: { defaultView: { level: "continent", continent: "asia" }, seed: "asia" },
};

export const Country: Story = {
  args: {
    defaultView: { level: "country", continent: "asia", countryCode: "VN" },
    seed: "viet nam",
  },
};

export const Region: Story = {
  args: {
    defaultView: { level: "region", continent: "asia", countryCode: "VN", region: "Hanoï" },
    seed: "hanoi",
  },
};

export const DetailedCountry: Story = {
  name: "A detailed country",
  parameters: {
    docs: {
      description: {
        story:
          "France is detailed (`@atlas-gourmand/ui/subdivisions`, Natural Earth 1:10m): from its own rung the map draws " +
          "the boundaries of its regions, and finer the boundaries of its departments — both finer than a border between " +
          "countries, clipped to the 1:50m coast. A place's `subdivisions` (its region, then its department) make the map " +
          "walk **country › region › department › recipes**, one rung per click; its `terroir` — the Avesnois, an area " +
          "rather than a town — is washed in its recipe's ink from the country's rung down. The overseas regions are " +
          "countries of their own on the map, never grouped with France.",
      },
    },
  },
  args: {
    defaultView: { level: "country", continent: "europe", countryCode: "FR" },
    seed: "france",
  },
};

export const Department: Story = {
  name: "A department",
  args: {
    defaultView: {
      level: "subdivision",
      continent: "europe",
      countryCode: "FR",
      subdivision: "FR-59",
    },
    seed: "nord",
  },
};

export const PhotoPins: Story = {
  name: "Photo pins",
  parameters: {
    docs: {
      description: {
        story:
          "Recipes flagged with a `photo` are held by a memo clip. They're shown here at country level, " +
          "where each pin stands for a single region: Puebla's carries its vignette, the others stay bare pushpins.",
      },
    },
  },
  args: {
    defaultView: { level: "country", continent: "americas", countryCode: "MX" },
    seed: "mexico",
  },
};

export const ReadOnly: Story = {
  name: "Read-only",
  args: { readOnly: true, maxPins: 9, seed: "home" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryAllByRole("button")).toHaveLength(0);
    await expect(canvas.queryByRole("navigation")).toBeNull();
  },
};

export const HeavyWear: Story = {
  name: "Heavy wear",
  args: { wear: "heavy", seed: "terrain" },
};

export const NoWear: Story = {
  name: "Fresh paper",
  args: { wear: false, seed: "fresh" },
};

export const NarrowColumn: Story = {
  name: "In a narrow column",
  parameters: {
    docs: {
      description: {
        story:
          "Same component, 320px container: the format switches to 4/3 and the labels fade away — " +
          "the map responds to its column, not to the window.",
      },
    },
  },
  render: (args) => (
    <div style={{ width: 320 }}>
      <AtlasMap {...args} />
    </div>
  ),
};

export const Controlled: Story = {
  name: "Controlled by the screen",
  parameters: {
    docs: {
      description: {
        story:
          "Controlled mode: the screen owns the view and the map no longer decides anything about it. " +
          "The shortcuts below and the breadcrumb all write to the same state.",
      },
    },
  },
  render: (args) => {
    const [view, setView] = useState<AtlasView>({ level: "world" });
    const [picked, setPicked] = useState<string>();
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {(
            [
              ["world", "Monde", { level: "world" }, <Icon key="world" icon={IconWorld} />],
              [
                "americas",
                "Amériques",
                { level: "continent", continent: "americas" },
                <Icon key="americas" icon={IconWorld} />,
              ],
              [
                "japan",
                "Japon",
                { level: "country", continent: "asia", countryCode: "JP" },
                tagSign("k:JP"),
              ],
              [
                "italy",
                "Italie",
                { level: "country", continent: "europe", countryCode: "IT" },
                tagSign("k:IT"),
              ],
            ] as Array<[string, string, AtlasView, ReactNode]>
          ).map(([id, label, v, icon]) => (
            <Tag
              key={id}
              icon={icon}
              selected={
                view.level === v.level &&
                (view.countryCode ?? view.continent) === (v.countryCode ?? v.continent)
              }
              onClick={() => setView(v)}
            >
              {label}
            </Tag>
          ))}
        </div>
        <AtlasMap
          {...args}
          view={view}
          onViewChange={setView}
          selected={picked}
          onSelectPlace={(p) => setPicked(p.id)}
        />
        <p style={{ font: "var(--text-body-sm) var(--font-body)", color: "var(--text-muted)" }}>
          {picked
            ? `Picked recipe: ${places.find((p) => p.id === picked)?.label}`
            : "Go down to a region, then pick a pin."}
        </p>
      </div>
    );
  },
};
