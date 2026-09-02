import type { Meta, StoryObj } from "@storybook/react-vite";
import { Polaroid, Stamp } from "@atlas-gourmand/ui";

const meta: Meta<typeof Polaroid> = {
  title: "Core/Polaroid",
  component: Polaroid,
  parameters: {
    docs: {
      description: {
        component:
          "Photo instantanée collée dans le carnet — cadre crème, bande basse épaisse, légende écrite au marqueur. " +
          "Deux formats de film aux cotes réelles : « instax » (portrait 54 × 86 mm) et « wide » (paysage 108 × 86 mm) ; " +
          "les proportions tiennent à n'importe quelle largeur, il suffit de donner `width` (ou de laisser le cadre remplir sa colonne). " +
          "S'utilise pour illustrer une recette (le format wide se pose bien en tête de colonne), un récit de voyage ou un mur de photos du profil.\n\n" +
          "**Voix de la légende** : manuscrite, en minuscules, une ligne, comme notée au feutre le soir même — " +
          "« le bouillon mijotait depuis 4 h du matin », pas « Bouillon de bœuf traditionnel ». Les noms de plats gardent leur langue et leurs diacritiques. " +
          "L'inclinaison de la légende est déterministe : la même légende penche toujours pareil.\n\n" +
          "**Fixations** : `attach` pose la photo à la main — `tape` (scotch, bords déchirés), " +
          "`staple` (agrafe acier) ou `pin` (punaise à dôme). `attachAt` la place — un point unique (`top`, `top-left`, `top-right`, `bottom-left`, `bottom-right`) " +
          "ou deux fixations avec `corners` (haut gauche + haut droite) ou `diagonal` (haut gauche + bas droite) ; " +
          "par défaut le scotch et la punaise se posent en haut, l'agrafe dans l'angle. `attachInk` la teinte — ambre, acier et charbon par défaut, " +
          "l'une des neuf encres de tampon sinon. `attachFinish` ne joue que sur le scotch : `translucent` (ruban jauni, laisse voir le papier, défaut) " +
          "ou `kraft` (papier crêpé mat et opaque, fines stries transversales). `attachAngle` fixe l'angle en degrés — " +
          "un décalage ajouté à l'angle naturel du point d'ancrage, à la place de la petite inclinaison déterministe ; c'est lui qui penche une punaise. " +
          "Les fixations relèvent de l'unique écart documenté aux règles « pas de dégradés, pas de transparence » — matière d'objets posés, jamais de l'UI ; " +
          "le kraft reste opaque, seul le translucide laisse voir le papier. Deux fixations maximum par photo.\n\n" +
          "**Objet « collé »** : c'est l'un des rares composants qui accepte un `tilt` (−3 à 2°, tokens `--tilt-1..3`). " +
          "Sans `image`, la fenêtre affiche le placeholder rayé « [croquis : …] » — l'imagerie de la marque reste le croquis de carnet.",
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
  name: "Wide (paysage)",
  args: {
    format: "wide",
    caption: "6 h du matin, il pleuvait déjà",
    imageNote: "trottoir de Hanoï, tabourets bas",
  },
};

export const LesDeuxFormats: Story = {
  name: "Les deux formats",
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

export const Fixations: Story = {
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
    </div>
  ),
};

export const DeuxFixations: Story = {
  name: "Deux fixations",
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
    </div>
  ),
};

export const EncresDeMarqueur: Story = {
  name: "Encres de marqueur",
  render: () => (
    <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
      <Polaroid width={210} caption="charbon — par défaut" imageNote="croquis" />
      <Polaroid width={210} ink="blue" caption="feutre bleu du carnet" imageNote="croquis" />
      <Polaroid width={210} ink="red" caption="rouge tampon, à doser" imageNote="croquis" />
      <Polaroid width={210} ink="sepia" caption="sépia, vieux tirage" imageNote="croquis" />
    </div>
  ),
};

export const SansLegende: Story = {
  name: "Sans légende",
  args: { caption: undefined, imageNote: "marché de Fès, étal d'épices" },
};

export const IllustrationDeRecette: Story = {
  name: "Illustration de recette",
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
        <Stamp country="Việt Nam" region="Hanoï" size={104} tilt={5} />
      </div>
    </div>
  ),
};
