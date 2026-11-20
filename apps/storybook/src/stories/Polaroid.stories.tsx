import type { Meta, StoryObj } from "@storybook/react-vite";
import { Polaroid, Stamp } from "@atlas-gourmand/ui";

const meta: Meta<typeof Polaroid> = {
  title: "Core/Polaroid",
  component: Polaroid,
  parameters: {
    docs: {
      description: {
        component:
          "Instant photo pasted into the journal — cream frame, thick bottom strip, caption written in marker. " +
          'Two film formats at their real dimensions: "instax" (portrait 54 × 86 mm) and "wide" (landscape 108 × 86 mm); ' +
          "the proportions hold at any width, just set `width` (or let the frame fill its column). " +
          "Use it to illustrate a recipe (the wide format sits well at the top of a column), a travel story or a photo wall on the profile.\n\n" +
          "**Caption voice**: handwritten, lowercase, one line, as if jotted down in felt-tip that same evening — " +
          "« le bouillon mijotait depuis 4 h du matin », not « Bouillon de bœuf traditionnel ». Dish names keep their language and diacritics. " +
          "The caption's tilt is deterministic: the same caption always leans the same way — and with `seed` (a stable id: the " +
          "recipe's, the place's), the caption and the fastener lean from it alone, the same way in every language.\n\n" +
          "**Fasteners**: `attach` fixes the photo by hand — `tape` (tape with torn ends), " +
          "`staple` (steel staple), `pin` (domed pushpin) or `paperclip` (paperclip). `attachAt` places it — a single spot (`top`, `top-left`, `top-right`, `bottom-left`, `bottom-right`) " +
          "or two fasteners with `corners` (top left + top right) or `diagonal` (top left + bottom right); " +
          "by default tape and pushpin go at the top, staple and paperclip near the top-left corner. `attachInk` tints it — amber, steel, charcoal and bare steel by default, " +
          "otherwise one of the nine stamp inks (the paperclip is then plastic-coated). `attachFinish` only affects tape: `translucent` (yellowed tape that lets the paper show through, default) " +
          "or `kraft` (matte, opaque crepe paper, fine crosswise streaks). `attachAngle` sets the angle in degrees — " +
          "an offset added to the anchor spot's natural angle, in place of the small deterministic tilt; it's what leans a pushpin. " +
          "The paperclip, for its part, _grips_ the edge: it sticks out a third of its length, stays perpendicular to the edge even near the corner (it doesn't follow the diagonal), " +
          "and flips over on the bottom edge. Beyond the edge you see the whole wire; on the photo, only the front tongue — the other one passes behind the paper. " +
          "Leaned by `attachAngle`, it pivots around the point where it grips the edge. " +
          'Fasteners fall under the pasted-objects rule: only the photoreal material of an object pasted into the journal escapes "no gradients, no transparency", never a UI surface; ' +
          "kraft stays opaque, only translucent tape lets the paper show through. Two fasteners max per photo.\n\n" +
          '**A "pasted" object**: it\'s one of the few components that accept a `tilt` (−3 to 2°, tokens `--tilt-1..3`). ' +
          "Without `image`, the window shows the striped « [croquis : …] » placeholder (“[sketch: …]” on an English page) — the " +
          "brand's imagery remains the notebook sketch.",
      },
    },
  },
  args: {
    caption: "le bouillon de la rue Bát Đàn",
    imageNote: "bol de phở, baguettes, herbes",
  },
};
export default meta;
type Story = StoryObj<typeof Polaroid>;

export const Instax: Story = { name: "Instax (portrait)" };

export const Wide: Story = {
  name: "Wide (landscape)",
  args: {
    format: "wide",
    caption: "6 h du matin, il pleuvait déjà",
    imageNote: "trottoir de Hanoï, tabourets bas",
  },
};

export const BothFormats: Story = {
  name: "Both formats",
  render: () => (
    <div style={{ display: "flex", gap: 28, alignItems: "flex-start", flexWrap: "wrap" }}>
      <Polaroid
        caption="le bouillon de la rue Bát Đàn"
        imageNote="bol de phở, baguettes, herbes"
        tilt={-3}
      />
      <Polaroid
        format="wide"
        caption="6 h du matin, il pleuvait déjà"
        imageNote="trottoir de Hanoï, tabourets bas"
        tilt={2}
      />
    </div>
  ),
};

export const Fasteners: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 34, flexWrap: "wrap", padding: "44px 8px 40px" }}>
      <Polaroid width={230} attach="tape" tilt={-2} caption="scotch, en haut" imageNote="croquis" />
      <Polaroid
        width={230}
        attach="tape"
        attachFinish="kraft"
        tilt={1.5}
        caption="scotch effet kraft"
        imageNote="croquis"
      />
      <Polaroid
        width={230}
        attach="staple"
        tilt={-1}
        caption="agrafe dans l'angle"
        imageNote="croquis"
      />
      <Polaroid
        width={230}
        attach="pin"
        attachAngle={-16}
        tilt={2}
        caption="punaise penchée"
        imageNote="croquis"
      />
      <Polaroid
        width={230}
        attach="tape"
        attachInk="teal"
        tilt={-2.5}
        caption="scotch teinté, façon washi"
        imageNote="croquis"
      />
      <Polaroid
        width={230}
        attach="pin"
        attachInk="red"
        tilt={1}
        caption="punaise rouge"
        imageNote="croquis"
      />
      <Polaroid
        width={230}
        attach="paperclip"
        tilt={-1.5}
        caption="trombone, acier nu"
        imageNote="croquis"
      />
      <Polaroid
        width={230}
        attach="paperclip"
        attachInk="blue"
        attachAt="top-right"
        tilt={1.5}
        caption="trombone gainé bleu"
        imageNote="croquis"
      />
    </div>
  ),
};

export const Paperclip: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "The paperclip grips the photo's edge and sticks out a third of its length: beyond the edge, both tongues and the bend; " +
          "on the photo, only the front tongue. Upright on the top edge, flipped over on the bottom edge, " +
          "leaned by `attachAngle` around the point where it grips the edge.",
      },
    },
  },
  render: () => (
    <div style={{ display: "flex", gap: 34, flexWrap: "wrap", padding: "44px 8px 60px" }}>
      <Polaroid
        width={230}
        attach="paperclip"
        attachAt="top"
        tilt={1}
        caption="au milieu du bord"
        imageNote="croquis"
      />
      <Polaroid
        width={230}
        attach="paperclip"
        attachAt="bottom-right"
        tilt={-1.5}
        caption="retourné en bas"
        imageNote="croquis"
      />
      <Polaroid
        width={230}
        attach="paperclip"
        attachAngle={-14}
        tilt={2}
        caption="glissé de travers"
        imageNote="croquis"
      />
      <Polaroid
        width={230}
        attach="paperclip"
        attachInk="red"
        attachAt="diagonal"
        tilt={-1}
        caption="gainés de rouge"
        imageNote="croquis"
      />
    </div>
  ),
};

export const TwoFasteners: Story = {
  name: "Two fasteners",
  render: () => (
    <div style={{ display: "flex", gap: 34, flexWrap: "wrap", padding: "44px 8px 60px" }}>
      <Polaroid
        width={230}
        attach="tape"
        attachAt="corners"
        tilt={1.5}
        caption="scotch, deux angles"
        imageNote="croquis"
      />
      <Polaroid
        width={230}
        attach="tape"
        attachAt="diagonal"
        tilt={-1.5}
        caption="scotch, angles opposés"
        imageNote="croquis"
      />
      <Polaroid
        width={230}
        attach="pin"
        attachAt="corners"
        tilt={1}
        caption="deux punaises"
        imageNote="croquis"
      />
      <Polaroid
        width={230}
        attach="staple"
        attachAt="corners"
        tilt={-1}
        caption="deux agrafes"
        imageNote="croquis"
      />
      <Polaroid
        width={230}
        attach="paperclip"
        attachAt="corners"
        tilt={1.5}
        caption="deux trombones"
        imageNote="croquis"
      />
    </div>
  ),
};

export const MarkerInks: Story = {
  name: "Marker inks",
  render: () => (
    <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
      <Polaroid width={210} caption="charbon — par défaut" imageNote="croquis" />
      <Polaroid width={210} ink="blue" caption="feutre bleu du carnet" imageNote="croquis" />
      <Polaroid width={210} ink="red" caption="rouge tampon, à doser" imageNote="croquis" />
      <Polaroid width={210} ink="sepia" caption="sépia, vieux tirage" imageNote="croquis" />
    </div>
  ),
};

export const NoCaption: Story = {
  name: "No caption",
  args: { caption: undefined, imageNote: "marché de Fès, étal d'épices" },
};

export const RecipeIllustration: Story = {
  name: "Recipe illustration",
  render: () => (
    <div style={{ maxWidth: 620, position: "relative", paddingTop: 12 }}>
      <Polaroid
        format="wide"
        width={620}
        tilt={-1.5}
        attach="tape"
        caption="le bouillon mijotait depuis 4 h du matin"
        imageNote="bol de phở bò fumant, herbes, citron vert"
      />
      <div style={{ position: "absolute", right: -26, top: -10 }}>
        <Stamp countryCode="VN" country="Việt Nam" region="Hanoï" size={104} tilt={5} />
      </div>
    </div>
  ),
};
