import type { CSSProperties } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CutGauge } from "@atlas-gourmand/ui";

/** The graph paper a host lays under its gauges — the component draws none of its own. */
const graph: CSSProperties = {
  display: "inline-flex",
  flexWrap: "wrap",
  alignItems: "flex-end",
  justifyContent: "space-evenly",
  gap: "22px 30px",
  padding: "20px 18px 16px",
  border: "1px solid var(--border-soft)",
  backgroundColor: "var(--surface-card)",
  backgroundImage: "var(--texture-graph)",
  backgroundSize: "var(--graph-step) var(--graph-step)",
};

const meta: Meta<typeof CutGauge> = {
  title: "Recipe/CutGauge",
  component: CutGauge,
  parameters: {
    docs: {
      description: {
        component:
          "**A cut drawn as a workshop sketch** — the object of a cut's sheet in the encyclopedia's « Gestes » tab, " +
          "its tile, its preview card, and the comparison plate at the top of the tab.\n\n" +
          "**Always life size.** One millimeter of the cut is one CSS millimeter (`CUT_MM`, 96 px to 25.4 mm): true " +
          "on a common desktop screen, an approximation elsewhere, and the same everywhere — so a brunoise and a " +
          "mirepoix compare wherever they are drawn. There is no scale to pick: a host narrower than the piece " +
          "**cuts it with its edge, never shrinks it**; a tile that can't hold one goes two columns wide " +
          "(`cutGaugeSize` gives the drawing's size in px for that decision).\n\n" +
          "**Drawn flat, in views.** The cut face is hatched, as a section is drawn; a stick shows its face and its " +
          "side, a plate its face and its edge, and **two dashed projection lines** tie one view to the next — the " +
          "drawing convention for « this view is the end of that one ». A bevel is seen from the side, its length " +
          "measured along the bottom edge, its `angle` marked by an arc inside the bottom-left corner.\n\n" +
          "**Dimensions by hand**, in Patrick Hand at 17px: the width below, the height on the right. A range is " +
          "written by its upper bound, approximate (« ≈ 5 cm »), and the smallest piece allowed is dashed inside " +
          "the largest when there is room to see it; a fixed value is written as is (« 1 cm »). Under a centimeter " +
          "in mm, beyond in cm. `dimensions={false}` keeps the piece alone, for a thumbnail or the plate.\n\n" +
          "**No ground of its own**: the host lays the graph paper (`--texture-graph`, `--graph-step`), so several " +
          "gauges share one grid. Ink on paper, never the vegetable's color.\n\n" +
          "**Languages.** The views' names and the accessible description come from the `ui` catalog " +
          "(`cutGauge.*`), the description a whole sentence by interpolation (« Bâtonnet : section ≈ 2 mm, " +
          'longueur ≈ 5 cm », "Stick: cross-section ≈ 2 mm, length ≈ 5 cm"); the dimensions take the ' +
          'grammar\'s decimal mark (« ≈ 1,5 cm », "≈ 1.5 cm"), so a gauge is the same size in every language. ' +
          "For a text that cites a cut, `formatCutRange(m, grammar)` writes both bounds (« 1 à 2 mm », " +
          '"1–2 mm"); `formatCutMeasure` and `cutGaugeSize` take the grammar too, French by default.',
      },
    },
  },
  args: { shape: "stick", section: [1, 2], length: [40, 50] },
};
export default meta;
type Story = StoryObj<typeof CutGauge>;

export const Julienne: Story = {
  render: (args) => (
    <div style={graph}>
      <CutGauge {...args} />
    </div>
  ),
};

export const FourShapes: Story = {
  name: "Four shapes",
  render: () => (
    <div style={graph}>
      <CutGauge shape="cube" section={[4, 5]} />
      <CutGauge shape="stick" section={[1, 2]} length={[40, 50]} />
      <CutGauge shape="plate" section={10} thickness={[1, 2]} />
      <CutGauge shape="bevel" section={[10, 15]} length={[20, 30]} angle={45} />
    </div>
  ),
};

export const ComparisonPlate: Story = {
  name: "Comparison plate",
  parameters: {
    docs: {
      description: {
        story:
          "The cuts side by side without their dimensions, on one sheet of graph paper — the plate at the top of " +
          "the « Couper » section. Same scale everywhere: the scale is life size.",
      },
    },
  },
  render: () => (
    <div style={graph}>
      <CutGauge shape="stick" section={[1, 2]} length={[40, 50]} dimensions={false} />
      <CutGauge shape="cube" section={[1, 2]} dimensions={false} />
      <CutGauge shape="cube" section={[4, 5]} dimensions={false} />
      <CutGauge shape="cube" section={[10, 15]} dimensions={false} />
      <CutGauge shape="plate" section={10} thickness={[1, 2]} dimensions={false} />
      <CutGauge shape="bevel" section={[10, 15]} length={[20, 30]} dimensions={false} />
    </div>
  ),
};
