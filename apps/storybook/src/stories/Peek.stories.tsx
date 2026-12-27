import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { CutGauge, Peek, PeekCard, type PeekSheet } from "@atlas-gourmand/ui";
import culantroPlate from "@atlas-gourmand/site/assets/drawings/culantro.jpg";
import cilantroPlate from "@atlas-gourmand/site/assets/drawings/cilantro.jpg";
import starAnisePlate from "@atlas-gourmand/site/assets/drawings/star-anise.jpg";
import noodleBasketSketch from "@atlas-gourmand/site/assets/sketches/noodle-basket.jpg";

const NGO_GAI: PeekSheet = {
  heading: "Encyclopédie · herbe",
  reference: "n° 027",
  name: "Ngò gai",
  lang: "vi",
  lede: "La coriandre longue. Une herbe d'Amérique tropicale, qui a fini sur le plateau d'herbes du phở.",
  image: culantroPlate,
  rows: [
    { label: "À défaut", value: "la coriandre, en doublant la dose" },
    { label: "Où le trouver", value: "épiceries asiatiques et antillaises, au frais" },
  ],
  onOpen: () => {},
};

const NGO_RI: PeekSheet = {
  heading: "Encyclopédie · herbe",
  reference: "n° 029",
  name: "Ngò rí",
  lang: "vi",
  lede: "La coriandre. Au Việt Nam, elle tombe hachée sur le bol de phở avec la ciboule, au Nord comme au Sud.",
  image: cilantroPlate,
  rows: [
    { label: "À défaut", value: "le ngò gai, moitié moins" },
    { label: "Où le trouver", value: "partout, au rayon frais" },
  ],
  onOpen: () => {},
};

const HOI: PeekSheet = {
  heading: "Encyclopédie · épice",
  reference: "n° 031",
  name: "Hồi",
  lang: "vi",
  lede: "La badiane. Une étoile à huit branches, cueillie verte dans les montagnes de Lạng Sơn, qui donne au bouillon du phở sa note douce.",
  image: { src: starAnisePlate, width: 1073, height: 1599 },
  imageAlt: "Planche botanique : un rameau de badiane, ses fleurs et ses étoiles",
  rows: [
    { label: "À défaut", value: "anis vert ou fenouil, dans une mousseline" },
    { label: "Où le trouver", value: "épiceries asiatiques, magasins d'épices" },
  ],
  onOpen: () => {},
};

const THAO_QUA: PeekSheet = {
  heading: "Encyclopédie · épice",
  reference: "n° 033",
  name: "Thảo quả",
  lang: "vi",
  lede: "La cardamome noire du phở. Un gros fruit ridé, séché au feu de bois dans les montagnes du Nord.",
  rows: [
    { label: "À défaut", value: "la cardamome noire de l'Inde" },
    { label: "Où le trouver", value: "épiceries asiatiques, sous le nom de tsaoko" },
  ],
  onOpen: () => {},
};

const VOT_TRUNG: PeekSheet = {
  kind: "utensil",
  heading: "Encyclopédie · ustensile",
  reference: "Objet n° 017",
  name: "Vợt trụng",
  lang: "vi",
  lede: "Le petit panier à long manche du marchand de phở. Une portion de nouilles, une ou deux secondes dans l'eau bouillante, et le bol est prêt.",
  image: noodleBasketSketch,
  rows: [
    { label: "À défaut", value: "une petite passoire à manche" },
    { label: "Où le trouver", value: "épiceries asiatiques, rayon ustensiles" },
  ],
  onOpen: () => {},
};

const DAM_TOI: PeekSheet = {
  kind: "preparation",
  heading: "Carnet · recette de base",
  reference: "Việt Nam",
  name: "Dấm tỏi",
  lang: "vi",
  lede: "Vinaigre de riz à l'ail et au piment, celui des tables de phở à Hanoï",
  imageNote: "bocal d'ail au vinaigre",
  rows: [
    { label: "Temps", value: "10 min, puis trois jours de repos" },
    { label: "Dedans", value: "ail, piment oiseau, vinaigre de riz" },
    { label: "Se garde", value: "un mois au frais, bocal fermé" },
  ],
  onOpen: () => {},
};

const JULIENNE: PeekSheet = {
  kind: "technique",
  heading: "Encyclopédie · couper",
  reference: "Geste n° G-01",
  name: "Julienne",
  lede: "Des bâtonnets fins comme des allumettes, tous de la même taille : ils cuisent ensemble et croquent pareil.",
  visual: <CutGauge shape="stick" section={[1, 2]} length={[40, 50]} />,
  visualWide: true,
  rows: [
    { label: "Outil", value: "un couteau d'office, une mandoline" },
    { label: "Mesure", value: "1 à 2 mm de côté, 5 cm de long" },
  ],
  onOpen: () => {},
};

const ECUMER: PeekSheet = {
  kind: "technique",
  heading: "Encyclopédie · cuire",
  reference: "Geste n° G-12",
  name: "Écumer",
  lede: "Retirer la mousse grise qui monte d'un bouillon. C'est elle qui le troublerait.",
  imageNote: "écumer",
  rows: [
    { label: "Outil", value: "une écumoire et un bol d'eau froide" },
    { label: "Mesure", value: "les 20 premières minutes, puis de temps en temps" },
  ],
  onOpen: () => {},
};

const meta: Meta<typeof Peek> = {
  title: "Core/Peek",
  component: Peek,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "**A quick look at something that has its own page** — a foodstuff or a utensil of the encyclopedia, a base " +
          "recipe of the journal — without leaving the page being read. The word is underlined in dotted, faded ink " +
          "and followed by a small **sign**; stopping on it pulls a ruled index card out of the file.\n\n" +
          "**The sign.** A little card for what has a sheet in the encyclopedia; a **knife slicing** (Tabler's " +
          '`slice`) for a `kind="technique"`, a gesture of the encyclopedia, cut or cooking; a **mortar and pestle** for a ' +
          '`kind="preparation"`, a base recipe another recipe calls for — it tells, right on the line, that this one ' +
          "isn't bought but made. No icon set has a mortar, " +
          "so it is drawn on the same 24 grid, with the same 1.75 pen line. Only what has a page gets " +
          "a sign and an underline — the onion and the water stay plain text.\n\n" +
          "**The card.** It is a pasted object, like the bristol `CatalogCard`: blue ruling, a red header rule, a tilt " +
          "drawn from the name (the same card always leans the same way) and a lifted shadow — from `seed` instead " +
          "when the page gives one, a stable id (the pantry ref, the utensil's or the gesture's id): it is then the " +
          "only input, so the card leans the same way in every language. Header: where it comes " +
          "out of and its number (« Encyclopédie · herbe », « n° 027 »). Then a **flat** thumbnail — the botanical plate, the " +
          "sketch, or the striped « [croquis : …] » placeholder (“[sketch: …]” in English) —, the name in its own " +
          "language, and the full page's " +
          "lede. Below, printed field names answered **by hand** (`--font-hand`, never under 17px), the handwriting " +
          "locked onto the ruling. One link at the foot: « Voir la fiche », « Voir la recette » for a preparation — " +
          "“See the entry”, “See the recipe” on an English page (`peek.*` in the catalog; `linkLabel` overrides " +
          "it).\n\n" +
          "**Content.** The answers are **written for the card**: a few words, a line or two, the way a hand would " +
          "note them — « la coriandre, en doublant la dose », not the sheet's first sentence. An ingredient and a " +
          "utensil answer « À défaut » and « Où le trouver »; a gesture « Outil » and « Mesure »; a " +
          "preparation « Temps », « Dedans » " +
          "and « Se garde ». Two or three rows: it is a quick look, the page keeps the rest.\n\n" +
          "**Behavior.** *Mouse*: the card comes out after a third of a second of hover and stays while the pointer " +
          "travels onto it; a click on the word still goes to the page. *Keyboard*: it opens on focus, Tab goes on " +
          "into its link, Escape puts it back. *Finger*: the first tap opens the card, its link goes to the page, a " +
          "tap elsewhere puts it back. Only one card is out at a time; scrolling puts it back. It sits above the word " +
          "when there is room, below otherwise, never off the screen.\n\n" +
          '**At the end of a line.** `variant="icon"` keeps the sign alone, for a line whose name is already a ' +
          "control — the shopping list, where the name checks the line.\n\n" +
          "**On its own.** `PeekCard` is the card without its word, for a page that lays it down at rest.\n\n" +
          "**Accessibility**: the card is a non-modal `dialog` named « Aperçu : … » (“Preview: …”), announced by " +
          'the word\'s `aria-expanded`; the sign alone of `variant="icon"` bears the same name unless given a ' +
          "`label`. The texture drops out under `prefers-contrast: more` (the ruling turns to the plain soft " +
          "line, the card takes an ink outline) and the slide under `prefers-reduced-motion`.",
      },
    },
  },
  args: { ...NGO_GAI, children: "ngò gai" },
};
export default meta;
type Story = StoryObj<typeof Peek>;

const prose = { maxWidth: 520, margin: "220px 0 40px", font: "17px/1.6 var(--font-body)" };

export const InASentence: Story = {
  name: "In a sentence",
  parameters: {
    docs: {
      description: {
        story:
          "Hover, focus or tap the word. The others around it stay plain text: they have no sheet.",
      },
    },
  },
  render: (args) => (
    <p style={prose}>
      Tout arrive cru sur la table : la coriandre, le citron vert, et une poignée de{" "}
      <Peek {...args} /> pour qui aime les herbes qui tiennent tête au bouillon.
    </p>
  ),
  // Keyboard: the card comes out on focus, Escape puts it back, the focus stays on the word.
  play: async ({ canvasElement }) => {
    const page = within(document.body);
    const word = () => within(canvasElement).getByText("ngò gai").closest("[aria-haspopup]");
    await userEvent.tab();
    await expect(word()).toHaveFocus();
    const card = await page.findByRole("dialog", { name: "Aperçu : Ngò gai" });
    await waitFor(() => expect(card).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() =>
      expect(page.queryByRole("dialog", { name: "Aperçu : Ngò gai" })).toBeNull(),
    );
    await expect(word()).toHaveFocus();
  },
};

export const Step: Story = {
  name: "Several in a step",
  parameters: {
    docs: {
      description: {
        story:
          "A recipe step that cites three things of the encyclopedia and one preparation. Moving from one word to the " +
          "next changes card almost at once.",
      },
    },
  },
  render: () => (
    <p style={prose}>
      Ajouter à l'eau les os, <Peek {...HOI}>l'anis étoilé</Peek> et{" "}
      <Peek {...THAO_QUA}>la cardamome noire</Peek>. Au moment de servir, réchauffer les nouilles
      dans le <Peek {...VOT_TRUNG}>vợt trụng</Peek>, puis verser un filet de{" "}
      <Peek {...DAM_TOI}>dấm tỏi</Peek> dans chaque bol.
    </p>
  ),
};

export const Preparation: Story = {
  name: "A preparation (mortar and pestle)",
  parameters: {
    docs: {
      description: {
        story:
          "A base recipe called for as an ingredient: the mortar replaces the little card, and the foot link " +
          "leads to the recipe.",
      },
    },
  },
  args: { ...DAM_TOI, children: "dấm tỏi" },
  render: (args) => (
    <p style={prose}>
      Les puristes de Hanoï n'ajoutent qu'un filet de <Peek {...args} /> dans leur bol.
    </p>
  ),
};

export const Gesture: Story = {
  name: "A gesture (knife slicing)",
  parameters: {
    docs: {
      description: {
        story:
          "A gesture of the encyclopedia. `visual` takes a drawing in place of the thumbnail: a cut's `CutGauge`, " +
          "life size on graph paper — in the square frame when it fits, across the card with its dimensions " +
          "(`visualWide`) when it is longer, the card widening to hold it. A gesture that isn't a cut has a sketch.",
      },
    },
  },
  args: { ...JULIENNE, children: "en julienne" },
  render: (args) => (
    <p style={prose}>
      Tailler la papaye verte <Peek {...args} />, puis <Peek {...ECUMER}>écumer</Peek> le bouillon
      pendant qu'elle dégorge.
    </p>
  ),
};

export const AsALink: Story = {
  name: "As a link",
  parameters: {
    docs: {
      description: {
        story: "With an `href` the word is a real link: a click, or Enter, follows it.",
      },
    },
  },
  args: { ...NGO_RI, children: "coriandre", href: "#ngo-ri", onOpen: undefined },
  render: (args) => (
    <p style={prose}>
      Hachée sur le bol avec la ciboule, la <Peek {...args} /> ne se discute pas.
    </p>
  ),
};

export const IconOnly: Story = {
  name: "Sign alone, at the end of a line",
  parameters: {
    docs: {
      description: {
        story:
          "Where the name is already a control. The accessible name says what the sign opens (`label`).",
      },
    },
  },
  args: { variant: "icon", label: "Aperçu et adresses : ngò gai" },
  render: (args) => (
    <div
      style={{
        ...prose,
        display: "flex",
        alignItems: "center",
        gap: 8,
        maxWidth: 320,
        padding: "8px 0",
        borderBottom: "1px dashed var(--line-soft)",
      }}
    >
      <span style={{ flex: 1 }}>
        <b>½ botte</b> ngò gai
      </span>
      <Peek {...args} />
    </div>
  ),
};

const cards = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
  gap: "36px 28px",
  alignItems: "start",
  padding: 16,
};

export const Cards: StoryObj<typeof PeekCard> = {
  name: "The cards, at rest",
  parameters: {
    docs: {
      description: {
        story:
          "`PeekCard` laid on the page: an ingredient with its plate, a preparation, a utensil with its sketch, " +
          "an ingredient without a picture — the striped placeholder stands in —, and two gestures: a cut with " +
          "its gauge across the card, a cooking with its sketch.",
      },
    },
  },
  render: () => (
    <div style={cards}>
      <PeekCard {...NGO_GAI} />
      <PeekCard {...DAM_TOI} />
      <PeekCard {...VOT_TRUNG} />
      <PeekCard {...THAO_QUA} />
      <PeekCard {...JULIENNE} />
      <PeekCard {...ECUMER} />
    </div>
  ),
};

export const SizedPicture: StoryObj<typeof PeekCard> = {
  name: "With a picture that carries its size",
  parameters: {
    docs: {
      description: {
        story:
          "An `image` given as `{ src, width, height }`, as the site does: the thumbnail keeps its 3:4 frame, " +
          "never the picture's own height.",
      },
    },
  },
  render: () => (
    <div style={cards}>
      <PeekCard {...HOI} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const plate = within(canvasElement).getByRole("img", { name: /badiane/ });
    await expect(plate.offsetWidth).toBe(76);
    await expect(plate.offsetHeight).toBe(101);
  },
};

export const WithAnAllergen: StoryObj<typeof PeekCard> = {
  name: "With one of the reader's allergens",
  parameters: {
    docs: {
      description: {
        story:
          "`warning`: what the reader must see first — one of the allergens they declared in what the card names. " +
          "A red line under the header, before the picture; the site writes it from the profile.",
      },
    },
  },
  render: () => (
    <div style={cards}>
      <PeekCard {...DAM_TOI} warning="Contient un de tes allergènes : sulfites." />
    </div>
  ),
};
