import type { CSSProperties, ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Photo } from "@atlas-gourmand/ui";
import hoanKiem from "../assets/photos/hoan-kiem.jpg";
import phoBo from "../assets/photos/dishes/pho-bo.jpg";
import souk from "../assets/photos/souk-marrakech.jpg";
import merida from "../assets/photos/merida-casa-montejo.jpg";

const ALT = {
  hoanKiem: "La tour de la Tortue au milieu du lac Hoàn Kiếm, dans la brume du matin",
  phoBo: "Deux bols de phở bò fumants, herbes fraîches, citrons verts et piments",
  souk: "Un étal de lanternes ciselées allumées dans le souk de Marrakech",
  merida: "Le portail sculpté de la Casa de Montejo à Mérida, au crépuscule",
};

const meta: Meta<typeof Photo> = {
  title: "Core/Photo",
  component: Photo,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "A picture pasted into the journal, without the Polaroid frame: a print, a torn-out magazine page, " +
          "an old postcard brought back from the trip. Use it beside a story (`StoryCard`) or a waypoint (`Waypoint`), " +
          "to show the place rather than the dish — the dish is the Polaroid's job. " +
          "The image keeps its proportions, unless `ratio` crops it; `width` (300 px by default) stays capped by the column. " +
          "Without `image`, the striped « [croquis : …] » placeholder (“[sketch: …]” on an English page) — the brand's imagery " +
          "remains the notebook sketch.\n\n" +
          "**Edges** (`edge`): `cut` (clean cut, default), `crumpled` (crumpled edges, legible center — the creases run in a band " +
          "along the edges and fade toward the center, the outline barely ripples) or `torn` (torn-out magazine page: " +
          "a single torn side, the other three clean, and between the image's tear and the paper's a fibrous cream fringe). " +
          '`edgeLevel="heavy"` widens the crumpled band or deepens the bite. One torn side, never two: `tornSide` picks it, ' +
          "otherwise the seed does.\n\n" +
          '**Old postcard** (`postcard`, `true`/`"light"` or `"heavy"`): faded colors and sepia toning, a cream margin with ' +
          "deckled edges, yellowed edges and foxing, rounded, worn corners. It combines with any edge — torn, the torn side replaces " +
          "the deckle; crumpled, the creases run across the whole card, margin included (card stock cracks rather than ripples).\n\n" +
          "**Two captions, two voices.** `caption` is handwritten, in marker, _on the page_ below the photo — lowercase, " +
          "the explorer's voice, as if jotted down that same evening: « le lac, avant que la ville se réveille ». `postcardCaption` is " +
          "_printed_ on the card, in the margin below the image, in small caps: the place first, then what you see — " +
          "« HÀ NỘI — Le lac Hoàn Kiếm ». It only exists on a postcard. Place names keep their diacritics.\n\n" +
          "**Fasteners**: the same API as the Polaroid (`attach`, `attachAt`, `attachInk`, `attachFinish`, `attachAngle`) — the paperclip " +
          "grips the photo's edge and sticks out a third of its length. Two fasteners at most, of the same kind: `corners` or `diagonal`. " +
          "They go on the photo, never under the handwritten caption. Leave room above: the paperclip sticks out past the top edge.\n\n" +
          "Everything that varies — torn side, teeth, fringe, ripple, creases, notches, foxing, the lean of the fasteners and of the " +
          "caption — derives from a seed: `seed` when the page gives one, a stable id (the recipe's, the place's) that is then the " +
          "only input, so the English page wears the photo exactly as the French one; otherwise drawn from the content " +
          "(captions, note, alt text). Either way the same photo always wears the same way. These effects are reserved for `Photo`: the Polaroid " +
          "gets neither crumpling nor aging.\n\n" +
          "Creases, fibers, yellowing, foxing and toning fall under the pasted-objects rule: only the photoreal material " +
          'of an object pasted into the journal escapes "no gradients, no transparency", never a UI surface. They disappear ' +
          "under `prefers-contrast: more` — the photo gets its true colors back; the cuts (tear, fringe, deckle, corners) stay. " +
          'A "pasted" object: it accepts a `tilt` (−3 to 2°, tokens `--tilt-1..3`), reserved as always for pasted objects.',
      },
    },
  },
  args: {
    image: hoanKiem,
    alt: ALT.hoanKiem,
    caption: "le lac, avant que la ville se réveille",
  },
};
export default meta;
type Story = StoryObj<typeof Photo>;

/** A row of photos, with room above for the fasteners that stick out. */
function Row({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: 36,
        alignItems: "flex-start",
        padding: "36px 8px 24px",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export const Default: Story = {};

export const NoImage: Story = {
  name: "No image (sketch)",
  args: {
    image: undefined,
    alt: undefined,
    imageNote: "le lac Hoàn Kiếm, la tour au milieu",
    caption: "à redessiner au retour",
  },
};

export const Edges: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Clean cut, crumpled and torn, light then heavy. The center of a crumpled photo stays legible; " +
          "a torn page is torn on one side only.",
      },
    },
  },
  render: () => (
    <Row>
      <Photo width={260} image={phoBo} alt={ALT.phoBo} caption="coupé net" />
      <Photo width={260} image={phoBo} alt={ALT.phoBo} edge="crumpled" caption="froissé" />
      <Photo
        width={260}
        image={phoBo}
        alt={ALT.phoBo}
        edge="crumpled"
        edgeLevel="heavy"
        caption="froissé, gardé au fond du sac"
      />
      <Photo
        width={260}
        image={phoBo}
        alt={ALT.phoBo}
        edge="torn"
        caption="arraché d'un magazine"
      />
      <Photo
        width={260}
        image={phoBo}
        alt={ALT.phoBo}
        edge="torn"
        edgeLevel="heavy"
        caption="arraché à la hâte"
      />
    </Row>
  ),
};

export const TornPage: Story = {
  name: "Torn page, four sides",
  parameters: {
    docs: {
      description: {
        story:
          "`tornSide` picks the torn side; without it, the seed decides. Between the image's tear and the paper's, " +
          'the cream fringe — wider at "heavy".',
      },
    },
  },
  render: () => (
    <Row>
      {(["top", "right", "bottom", "left"] as const).map((side) => (
        <Photo
          key={side}
          width={250}
          image={souk}
          alt={ALT.souk}
          edge="torn"
          tornSide={side}
          edgeLevel={side === "right" || side === "left" ? "heavy" : "light"}
          caption={`arrachée par ${{ top: "le haut", right: "la droite", bottom: "le bas", left: "la gauche" }[side]}`}
        />
      ))}
    </Row>
  ),
};

export const Postcard: Story = {
  name: "Old postcard",
  parameters: {
    docs: {
      description: {
        story:
          'Sepia toning, a deckled cream margin, yellowed edges, foxing and worn corners; "heavy" has spent more years ' +
          "at the bottom of a box. The printed caption reads in the margin, below the image.",
      },
    },
  },
  render: () => (
    <Row>
      <Photo
        width={320}
        image={hoanKiem}
        alt={ALT.hoanKiem}
        postcard
        postcardCaption="HÀ NỘI — Le lac Hoàn Kiếm"
        caption="trouvée chez un bouquiniste de la rue Tràng Tiền"
      />
      <Photo
        width={320}
        image={merida}
        alt={ALT.merida}
        ratio="4 / 5"
        postcard="heavy"
        postcardCaption="MÉRIDA — La Casa de Montejo"
        caption="envoyée en 1962, jamais arrivée"
        ink="sepia"
      />
    </Row>
  ),
};

export const Combinations: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Torn postcard: the torn side replaces the deckle, the other three keep it. " +
          "Crumpled postcard: the creases run across the whole border, margin included.",
      },
    },
  },
  render: () => (
    <Row>
      <Photo
        width={300}
        image={hoanKiem}
        alt={ALT.hoanKiem}
        postcard
        postcardCaption="HÀ NỘI — Le lac Hoàn Kiếm"
        edge="torn"
        tornSide="right"
        caption="la moitié qu'on m'a laissée"
      />
      <Photo
        width={300}
        image={hoanKiem}
        alt={ALT.hoanKiem}
        postcard="heavy"
        postcardCaption="HÀ NỘI — Le lac Hoàn Kiếm"
        edge="torn"
        tornSide="bottom"
        caption="arrachée par le bas"
      />
      <Photo
        width={300}
        image={merida}
        alt={ALT.merida}
        ratio="3 / 2"
        postcard
        postcardCaption="MÉRIDA — La Casa de Montejo"
        edge="crumpled"
        edgeLevel="heavy"
        caption="pliée dans mon passeport"
      />
    </Row>
  ),
};

export const Fasteners: Story = {
  render: () => (
    <Row style={{ gap: 40, paddingTop: 48 }}>
      <Photo
        width={240}
        image={phoBo}
        alt={ALT.phoBo}
        attach="paperclip"
        tilt={-1.5}
        caption="trombone, acier nu"
      />
      <Photo
        width={240}
        image={phoBo}
        alt={ALT.phoBo}
        attach="paperclip"
        attachInk="red"
        attachAt="top-right"
        tilt={1.5}
        caption="trombone gainé rouge"
      />
      <Photo width={240} image={phoBo} alt={ALT.phoBo} attach="tape" tilt={-2} caption="scotch" />
      <Photo
        width={240}
        image={phoBo}
        alt={ALT.phoBo}
        attach="pin"
        attachAngle={-14}
        tilt={2}
        caption="punaise penchée"
      />
      <Photo
        width={240}
        image={souk}
        alt={ALT.souk}
        attach="tape"
        attachFinish="kraft"
        attachAt="corners"
        caption="deux bandes de kraft"
      />
      <Photo
        width={240}
        image={souk}
        alt={ALT.souk}
        attach="paperclip"
        attachAt="diagonal"
        attachInk="teal"
        caption="deux trombones en diagonale"
      />
    </Row>
  ),
};

export const HandwrittenCaption: Story = {
  name: "Handwritten caption",
  parameters: {
    docs: {
      description: {
        story:
          "Written on the page, below the photo — in marker, lowercase, the explorer's voice. Nine inks, " +
          "charcoal by default; the tilt is drawn from the text.",
      },
    },
  },
  render: () => (
    <Row>
      <Photo
        width={260}
        image={souk}
        alt={ALT.souk}
        edge="torn"
        caption="le souk des dinandiers, à la nuit tombée"
      />
      <Photo
        width={260}
        image={phoBo}
        alt={ALT.phoBo}
        ink="red"
        caption="deux bols, et tu n'en finis aucun"
      />
      <Photo
        width={260}
        image={merida}
        alt={ALT.merida}
        ratio="4 / 5"
        ink="blue"
        caption="la cochinita se mange trois rues plus loin"
      />
    </Row>
  ),
};

export const NarrowColumn: Story = {
  name: "Narrow column (280 px)",
  render: () => (
    <div style={{ width: 280, paddingTop: 36 }}>
      <Photo
        width={600}
        image={hoanKiem}
        alt={ALT.hoanKiem}
        postcard
        postcardCaption="HÀ NỘI — Le lac Hoàn Kiếm"
        attach="paperclip"
        caption="gardée dans le carnet"
      />
    </div>
  ),
};

export const Wide: Story = {
  name: "Wide (600 px)",
  render: () => (
    <div style={{ paddingTop: 44 }}>
      <Photo
        width={600}
        image={hoanKiem}
        alt={ALT.hoanKiem}
        postcard
        postcardCaption="HÀ NỘI — Le lac Hoàn Kiếm"
        attach="paperclip"
        tilt={-1.5}
        caption="gardée dans le carnet"
      />
    </div>
  ),
};
