import type { Meta, StoryObj } from "@storybook/react-vite";
import { Stamp, STAMP_MOTIFS, STAMP_MOTIF_IDS } from "@atlas-gourmand/ui";
import { IconToolsKitchen2 } from "@tabler/icons-react";
import { Icon } from "../icons";

const meta: Meta<typeof Stamp> = {
  title: "Stamps/Stamp",
  component: Stamp,
  parameters: {
    docs: {
      description: {
        component:
          "Passport visa stamp — **the journal's visual signature**. Marks a recipe's country/region of origin. " +
          "10 shapes × 9 inks, a single ink per stamp.\n\n" +
          '**Worn ink**: by default (`worn` / `worn="light"`) the ink is imperfect — uneven pressure from the stamp strike, ' +
          "speckling where the paper absorbs poorly, rough-edged strokes that bleed slightly. Wear is **deterministic**: " +
          "it grows from `seed` — a stable id, the region's or the recipe's —, the only input of the wear, the ghost strike, " +
          "the number and the default code when given, so a stamp is the same in every language; without it, from the printed " +
          "country/region. Two stamps side by side are never worn the same way, but each stamp stays stable " +
          'across renders. `worn="heavy"` accentuates everything and adds a **ghost double strike** (the stamp bouncing) — keep it ' +
          "for a few hero stamps; `worn={false}` gives the clean render.\n\n" +
          "**Mandatory motif**: every stamp carries a line illustration of the country (internal library — culinary, monument, " +
          "map, nature), resolved automatically from `countryCode`. With no drawn motif, the country's silhouette takes over " +
          "(import `@atlas-gourmand/ui/country-maps`, 241 countries, `-soft` ink fill), otherwise a compass rose. `motif` forces a specific " +
          "id, `children` slips in a custom symbol (Tabler icon, stroke 1.75) — which gets the same ink wear as " +
          "the rest of the stamp, double strike included. The motif is **the dominant element**: " +
          "it fills the whole heart of the stamp, and the texts arrange themselves around it, along the borders.\n\n" +
          "**Constrained texts**: reduced size, then SVG compression (`textLength`), so they never overflow the borders; on " +
          "complex shapes the text follows the border (arcs inscribed in the hexagon/octagon/diamond, the triangle's slanted sides). " +
          "`radius` sets the corner radius of straight-edged shapes.\n\n" +
          "**Struck abroad**: a stamp prints the visited country and region as a stamp struck there would — in their own " +
          "language and script (`country` + `countryLang`, `region` + `regionLang`: VIỆT NAM / HÀ NỘI, 日本 / 東京, المغرب / فاس). " +
          "Under a script that isn't Latin, `countryAlt` prints the country's English name as a second line (日本 / JAPAN) — a " +
          "line of its own where the line is straight, after a dot along an arc; a Latin-script country with a co-official " +
          "language prints both (PERÚ · PIRUW). Each run is set in its language (the Noto of its script draws it), a joined " +
          'script like Arabic is never letter-spaced, and the place\'s names are `translate="no"`. Its accessible name stays ' +
          "in the reader's language: `readAs` (« Tampon Japon, Tokyo », “Japan stamp, Tokyo”). Depending on the shape, a " +
          'made-up visa-style code (`code`, e.g. HAN · VN — with a `seed`, its first three letters and the ISO code —, `""` to hide it) ' +
          "and a stamp number (« N° 4821 », “No. 4821” in English) are added. The " +
          "site name never appears on a stamp, and a stamp carries **neither a date nor a customs mention** — that space " +
          "belongs to the motif.\n\n" +
          "Always a slight rotation (`tilt`, −3 to 2) when the stamp is laid on a page or a photo; `animate` for " +
          'the "stamp strike" effect.\n\n' +
          "**Fluid size**: `size` is the *desired* width, not a floor — the stamp never overflows its " +
          "container and its height follows the shape's ratio. To make it vary with the screen, give the container a " +
          "fluid width (`width: clamp(…)`) rather than computing a `size` in JavaScript.",
      },
    },
  },
  argTypes: {
    worn: {
      options: ["light", "heavy", false],
      control: {
        type: "inline-radio",
        labels: { light: "light (default)", heavy: "heavy", false: "clean" },
      },
    },
  },
  args: {
    countryCode: "VN",
    country: "Việt Nam",
    countryLang: "vi",
    region: "Hà Nội",
    regionLang: "vi",
    readAs: { country: "Viêt Nam", region: "Hanoï" },
  },
};
export default meta;
type Story = StoryObj<typeof Stamp>;

export const Round: Story = { args: { tilt: -3 } };
export const Postcard: Story = {
  name: "Postcard (rect)",
  args: { shape: "rect", ink: "blue", countryCode: "MX", country: "Mexique", region: "Puebla" },
};
export const Oval: Story = {
  args: { shape: "oval", ink: "green", countryCode: "MA", country: "Maroc", region: "Fès" },
};
export const Hexagon: Story = {
  args: { shape: "hex", ink: "purple", countryCode: "GR", country: "Grèce", region: "Náxos" },
};
export const Triangle: Story = {
  args: { shape: "triangle", ink: "red", countryCode: "PE", country: "Pérou", region: "Lima" },
};
export const Diamond: Story = {
  args: {
    shape: "diamond",
    ink: "green",
    countryCode: "TH",
    country: "Thaïlande",
    region: "Bangkok",
  },
};
export const Octagon: Story = {
  args: { shape: "octagon", ink: "blue", countryCode: "IT", country: "Italie", region: "Naples" },
};
export const Trapezoid: Story = {
  args: {
    shape: "trapezoid",
    ink: "purple",
    countryCode: "LB",
    country: "Liban",
    region: "Beyrouth",
  },
};
export const PostageStamp: Story = {
  name: "Postage stamp (postage)",
  args: { shape: "postage", ink: "red", countryCode: "JP", country: "Japon", region: "Tōkyō" },
};
export const Banner: Story = {
  name: "Ribbon cartouche (banner)",
  args: {
    shape: "banner",
    ink: "green",
    countryCode: "ET",
    country: "Éthiopie",
    region: "Addis-Abeba",
  },
};
export const StruckAbroad: Story = {
  name: "Struck abroad",
  parameters: {
    docs: {
      description: {
        story:
          "The place's own names, language and script — the country's English name as a second line under a script " +
          "that isn't Latin, both official languages for Peru; the accessible name stays in the reader's language.",
      },
    },
  },
  render: () => (
    <div
      style={{ display: "flex", gap: 28, flexWrap: "wrap", alignItems: "center", maxWidth: 900 }}
    >
      <Stamp
        shape="rect"
        countryCode="JP"
        country="日本"
        countryLang="ja"
        countryAlt="Japan"
        countryAltLang="en"
        region="東京"
        regionLang="ja"
        readAs={{ country: "Japon", region: "Tokyo" }}
        seed="tokyo"
        size={210}
      />
      <Stamp
        ink="teal"
        countryCode="KR"
        country="대한민국"
        countryLang="ko"
        countryAlt="South Korea"
        countryAltLang="en"
        region="서울"
        regionLang="ko"
        readAs={{ country: "Corée du Sud", region: "Séoul" }}
        seed="seoul"
        size={160}
      />
      <Stamp
        shape="oval"
        ink="rust"
        countryCode="MA"
        country="المغرب"
        countryLang="ar"
        countryAlt="Morocco"
        countryAltLang="en"
        region="فاس"
        regionLang="ar"
        readAs={{ country: "Maroc", region: "Fès" }}
        seed="fez"
        size={210}
      />
      <Stamp
        shape="postage"
        ink="purple"
        countryCode="PE"
        country="Perú"
        countryLang="es"
        countryAlt="Piruw"
        countryAltLang="qu"
        region="Lima"
        regionLang="es"
        readAs={{ country: "Pérou", region: "Lima" }}
        seed="lima"
        size={130}
      />
    </div>
  ),
};

export const StampWall: Story = {
  name: "Stamp wall",
  render: () => (
    <div
      style={{ display: "flex", gap: 28, flexWrap: "wrap", alignItems: "center", maxWidth: 900 }}
    >
      <Stamp countryCode="VN" country="Việt Nam" region="Hanoï" tilt={-3} size={150} />
      <Stamp
        shape="rect"
        ink="blue"
        countryCode="MX"
        country="Mexique"
        region="Puebla"
        tilt={2}
        size={200}
      />
      <Stamp
        shape="postage"
        ink="sepia"
        countryCode="JP"
        country="Japon"
        region="Tōkyō"
        tilt={1.5}
        size={140}
      />
      <Stamp
        shape="oval"
        ink="green"
        countryCode="MA"
        country="Maroc"
        region="Fès"
        tilt={-1.5}
        size={200}
      />
      <Stamp
        shape="triangle"
        ink="rust"
        countryCode="PE"
        country="Pérou"
        region="Lima"
        tilt={2}
        size={150}
      />
      <Stamp
        shape="banner"
        ink="red"
        countryCode="ET"
        country="Éthiopie"
        region="Addis-Abeba"
        tilt={-2}
        size={210}
      />
      <Stamp
        shape="hex"
        ink="purple"
        countryCode="GR"
        country="Grèce"
        region="Náxos"
        tilt={2}
        size={140}
      />
      <Stamp
        shape="diamond"
        ink="green"
        countryCode="TH"
        country="Thaïlande"
        region="Bangkok"
        tilt={-2.5}
        size={150}
      />
      <Stamp
        shape="octagon"
        ink="teal"
        countryCode="IT"
        country="Italie"
        region="Naples"
        tilt={1}
        size={150}
      />
      <Stamp
        shape="trapezoid"
        ink="bordeaux"
        countryCode="LB"
        country="Liban"
        region="Beyrouth"
        tilt={-1}
        size={180}
      />
    </div>
  ),
};
export const Motifs: Story = {
  name: "Motif library",
  render: () => (
    <div style={{ display: "flex", gap: 20, flexWrap: "wrap", maxWidth: 760 }}>
      {STAMP_MOTIF_IDS.map((id) => {
        const def = STAMP_MOTIFS[id];
        return (
          <figure key={id} style={{ margin: 0, textAlign: "center", width: 108 }}>
            <svg viewBox="0 0 100 100" width={84} height={84} style={{ color: "var(--visa-blue)" }}>
              <g
                fill="none"
                stroke="currentColor"
                strokeWidth={3.1}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {def.art}
              </g>
            </svg>
            <figcaption
              style={{ font: "500 12px/1.3 var(--font-body)", color: "var(--text-secondary)" }}
            >
              {def.label}
              <br />
              <span
                style={{
                  fontSize: 10,
                  textTransform: "uppercase",
                  letterSpacing: "var(--tracking-label)",
                }}
              >
                {def.category}
              </span>
            </figcaption>
          </figure>
        );
      })}
    </div>
  ),
};
export const WorldMaps: Story = {
  name: "World maps",
  render: () => (
    <div
      style={{ display: "flex", gap: 28, flexWrap: "wrap", alignItems: "center", maxWidth: 900 }}
    >
      <Stamp countryCode="BR" country="Brésil" region="Bahia" ink="green" tilt={-2} size={150} />
      <Stamp
        shape="hex"
        ink="red"
        countryCode="IN"
        country="Inde"
        region="Jaipur"
        tilt={1.5}
        size={150}
      />
      <Stamp
        shape="oval"
        ink="blue"
        countryCode="SN"
        country="Sénégal"
        region="Dakar"
        tilt={-1}
        size={200}
      />
      <Stamp
        shape="postage"
        ink="purple"
        countryCode="NO"
        country="Norvège"
        region="Bergen"
        tilt={2}
        size={140}
      />
      <Stamp
        shape="rect"
        ink="red"
        countryCode="ID"
        country="Indonésie"
        region="Bali"
        tilt={-1.5}
        size={200}
      />
      <Stamp
        shape="octagon"
        ink="green"
        countryCode="NZ"
        country="Nouvelle-Zélande"
        region="Wellington"
        tilt={1}
        size={150}
      />
    </div>
  ),
};
export const CornerRadius: Story = {
  name: "Corner radius",
  render: () => (
    <div style={{ display: "flex", gap: 28, flexWrap: "wrap", alignItems: "center" }}>
      <Stamp
        shape="rect"
        ink="blue"
        countryCode="MX"
        country="Mexique"
        region="Puebla"
        radius={0}
        size={180}
      />
      <Stamp
        shape="rect"
        ink="blue"
        countryCode="MX"
        country="Mexique"
        region="Puebla"
        size={180}
      />
      <Stamp
        shape="rect"
        ink="blue"
        countryCode="MX"
        country="Mexique"
        region="Puebla"
        radius={18}
        size={180}
      />
      <Stamp
        shape="hex"
        ink="purple"
        countryCode="GR"
        country="Grèce"
        region="Náxos"
        radius={12}
        size={140}
      />
      <Stamp
        shape="triangle"
        ink="red"
        countryCode="PE"
        country="Pérou"
        region="Lima"
        radius={14}
        size={150}
      />
    </div>
  ),
};
export const CustomSymbol: Story = {
  name: "Custom symbol",
  args: { children: <Icon icon={IconToolsKitchen2} /> },
};
export const InkSwatches: Story = {
  name: "Ink swatches",
  render: () => (
    <div
      style={{ display: "flex", gap: 24, flexWrap: "wrap", alignItems: "center", maxWidth: 880 }}
    >
      <Stamp ink="red" countryCode="VN" country="Việt Nam" region="Hanoï" size={140} tilt={-2} />
      <Stamp ink="blue" countryCode="MX" country="Mexique" region="Puebla" size={140} tilt={1.5} />
      <Stamp ink="green" countryCode="MA" country="Maroc" region="Fès" size={140} tilt={-1} />
      <Stamp ink="purple" countryCode="GR" country="Grèce" region="Náxos" size={140} tilt={2} />
      <Stamp ink="sepia" countryCode="IT" country="Italie" region="Naples" size={140} tilt={-2.5} />
      <Stamp ink="teal" countryCode="JP" country="Japon" region="Tōkyō" size={140} tilt={1} />
      <Stamp ink="rust" countryCode="PE" country="Pérou" region="Lima" size={140} tilt={-1.5} />
      <Stamp ink="black" countryCode="LB" country="Liban" region="Beyrouth" size={140} tilt={2} />
      <Stamp
        ink="bordeaux"
        countryCode="TH"
        country="Thaïlande"
        region="Bangkok"
        size={140}
        tilt={-2}
      />
    </div>
  ),
};
export const WearLevels: Story = {
  name: "Wear levels",
  render: () => (
    <div style={{ display: "flex", gap: 32, flexWrap: "wrap", alignItems: "center" }}>
      <Stamp countryCode="VN" country="Việt Nam" region="Hanoï" worn={false} size={160} />
      <Stamp countryCode="VN" country="Việt Nam" region="Hanoï" size={160} />
      <Stamp countryCode="VN" country="Việt Nam" region="Hanoï" worn="heavy" size={160} />
      <Stamp
        shape="rect"
        ink="teal"
        countryCode="MX"
        country="Mexique"
        region="Puebla"
        worn={false}
        size={200}
      />
      <Stamp
        shape="rect"
        ink="teal"
        countryCode="MX"
        country="Mexique"
        region="Puebla"
        size={200}
      />
      <Stamp
        shape="rect"
        ink="teal"
        countryCode="MX"
        country="Mexique"
        region="Puebla"
        worn="heavy"
        size={200}
      />
    </div>
  ),
};
export const CleanInk: Story = { name: "Clean ink", args: { worn: false } };
export const StampStrike: Story = { name: "Stamp strike", args: { animate: true, tilt: 2 } };
