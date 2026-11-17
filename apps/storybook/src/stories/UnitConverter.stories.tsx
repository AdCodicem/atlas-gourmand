import type { Meta, StoryObj } from "@storybook/react-vite";
import { DEMO_PANTRY, UnitConverter } from "@atlas-gourmand/ui";

const meta: Meta<typeof UnitConverter> = {
  title: "Recipe/UnitConverter",
  component: UnitConverter,
  parameters: {
    docs: {
      description: {
        component:
          "The converter brings back to the journal's measures what the readers bring home: " +
          "Chicago cups, London pints, a grandmother's mustard glass, a British gas mark. " +
          "Masses, volumes and oven temperatures; the logic lives in `conversion.ts` " +
          "(`convert`, `parseQty`, `targetUnits`), the component only lays it out.\n\n" +
          "**Mass and volume only meet through a foodstuff.** 100 g of flour and 100 g of honey " +
          "don't take up the same room: the bridge is the foodstuff's `density` (g/ml) in the " +
          "pantry, taken the way a kitchen measures — a powder spooned in and leveled, never " +
          "packed — and its `densityNote` is shown under the result. Without a foodstuff, the " +
          "target list still offers every volume, and the result asks for one. Only the " +
          "foodstuffs carrying a density or measures of their own are listed.\n\n" +
          "**Measures of their own.** A stick of butter, a knob of butter, a pinch of salt, a " +
          "medium or large egg only mean something for that foodstuff: they are declared on it " +
          "(`measures`) and join the unit lists under its name once it is chosen. Eggs are " +
          "weighed in the shell (« coquille comprise » under the result), and their label already " +
          "names them — « 2 gros œufs », not « 2 gros œufs d'œuf ».\n\n" +
          "**Sections.** Metric, French spoons, the old French household measures, then one " +
          "section per country — United States, United Kingdom, Australia —, then the oven. " +
          "Ounces and pounds are the same on both sides of the Atlantic: they appear under both.\n\n" +
          "**Which spoon.** « c. à s. » is 15 ml, as in the recipes; the US tablespoon " +
          "(14.8 ml) and the Australian one (20 ml) are units of their own. A US cup is " +
          "236.6 ml, a metric cup 250 ml; US and imperial pints and fluid ounces never mix.\n\n" +
          "**Writing the result.** Metric in the reader's decimals, three significant digits. " +
          "Spoons and household measures in the fractions a measuring set carries (⅛ ¼ ⅓ ½ ⅔ ¾); " +
          "a cup as it is measured — « ¾ cup US + 2 c. à s. » —; pounds with their ounces. " +
          "Temperatures go by fives, a French thermostat by 30 °C a step (« th. 6-7 » between " +
          "two graduations), a gas mark by its Fahrenheit definition. « ≈ » precedes anything " +
          "the page can't vouch for to the gram: a household measure, a density, a rounding " +
          "more than 2 % off. The fan-oven box takes 20 °C off — never off a gas mark.\n\n" +
          "The quantity reads the way a recipe writes it: « 1,5 », « ¾ », « 1 ½ », « 3/4 » — " +
          "either decimal mark in any language, and on an English page a comma that groups " +
          'thousands ("1,500"). What was typed is read back with the page\'s decimal mark.\n\n' +
          "**Languages.** Every word comes from the `ui` catalog (`conversion.*`, " +
          "`unitConverter.*`); the pure functions take the reader's `Grammar` as their last " +
          "argument, French by default (`convert`, `resolveUnit`, `groupUnits`, `parseQty`, " +
          "`writeQty`, `measureLabel`, `measureName`, `measureGroups`). In English: " +
          '"100 g of wheat flour" where French elides « de » / « d\' » (`grammar.of`); a ' +
          'measure singular up to one, fractions included ("¾ US cup", "1 ½ US cups" — ' +
          '`grammar.isPluralMeasure`); "¾ US cup + 2 tbsp"; a pound and its ounces side by ' +
          'side ("1 lb 2 oz"); "thermostat 6–7"; "Convection oven (−20 °C)". The pantry\'s ' +
          "words — names, a foodstuff's own measures, their notes — are content and come in " +
          "the page's language; `MEASURE_UNITS` holds the numbers only, its words come from " +
          "`measureLabel`, `measureName` and `measureGroups`." +
          "\n\n**Accessibility.** `titleAs` sets the title's heading level so it fits the page's outline (`h2` on the Conversions screen, under its `h1`). The result is an `<output>` read out politely as it changes.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 640, maxWidth: "100%" }}>
        <Story />
      </div>
    ),
  ],
  args: { pantry: DEMO_PANTRY },
};
export default meta;
type Story = StoryObj<typeof UnitConverter>;

export const FlourToLiters: Story = {
  name: "100 g of flour, in liters",
  args: { defaultFood: "wheat-flour", defaultTo: "l" },
};

export const Tablespoon: Story = {
  name: "A tablespoon, in milliliters",
  args: { defaultQty: "1", defaultFrom: "tbsp", defaultTo: "ml" },
};

export const CupComposite: Story = {
  name: "A cup and its spoons",
  parameters: {
    docs: {
      description: {
        story:
          "200 g of flour in US cups: no cup measure lands close enough, so the spoons " +
          "top it up, the way a US cook would measure it.",
      },
    },
  },
  args: { defaultQty: "200", defaultFood: "wheat-flour", defaultTo: "us-cup" },
};

export const StickOfButter: Story = {
  name: "A stick of butter",
  args: { defaultQty: "1", defaultFood: "butter", defaultFrom: "stick", defaultTo: "g" },
};

export const Oven: Story = {
  args: { defaultQty: "350", defaultFrom: "fahrenheit", defaultTo: "thermostat" },
};

export const NeedsFood: Story = {
  name: "Mass to volume, no foodstuff",
  args: { defaultTo: "ml" },
};

export const Narrow: Story = {
  name: "Narrow container",
  decorators: [
    (Story) => (
      <div style={{ width: 320 }}>
        <Story />
      </div>
    ),
  ],
  args: { defaultFood: "wheat-flour", defaultTo: "us-cup" },
};

export const Eggs: Story = {
  name: "Eggs by size",
  args: { defaultQty: "2", defaultFood: "egg", defaultFrom: "large", defaultTo: "g" },
};
