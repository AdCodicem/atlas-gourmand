import type { Meta, StoryObj } from "@storybook/react-vite";
import { Stamp, STAMP_MOTIFS, STAMP_MOTIF_IDS } from "@atlas-gourmand/ui";
import { Utensils } from "lucide-react";
import { Icon } from "../icons";

const meta: Meta<typeof Stamp> = {
  title: "Tampons/Stamp",
  component: Stamp,
  parameters: {
    docs: {
      description: {
        component:
          "Tampon visa de passeport — **la signature visuelle** du carnet. Marque le pays/région d'origine d'une recette. " +
          "10 formes × 9 encres, une seule encre par tampon.\n\n" +
          '**Encre usée** : par défaut (`worn` / `worn="light"`) l\'encre est imparfaite — pression inégale du coup de tampon, ' +
          "mouchetis là où le papier absorbe mal, traits aux bords rugueux qui bavent légèrement. L'usure est **déterministe** : " +
          "la graine dérive du pays/région, deux tampons côte à côte ne sont jamais usés pareil mais chaque tampon reste stable " +
          'entre rendus. `worn="heavy"` accentue tout et ajoute une **double frappe fantôme** (rebond du tampon) — à réserver ' +
          "à quelques tampons héros ; `worn={false}` donne le rendu net.\n\n" +
          "**Motif obligatoire** : chaque tampon porte une illustration au trait du pays (bibliothèque interne — culinaire, monument, " +
          "carte, nature), résolue automatiquement depuis `country`. Sans motif dessiné, la silhouette du pays prend le relais " +
          "(importer `@atlas-gourmand/ui/country-maps`, 241 pays, fond d'encre `-soft`), sinon rose des vents. `motif` force un id " +
          "précis, `children` glisse un symbole custom (icône Lucide, stroke 1.75) — qui reçoit la même usure d'encre que " +
          "le reste du tampon, double frappe comprise. Le motif est **l'élément dominant** : " +
          "il occupe tout le cœur du tampon, les textes se rangent autour, le long des bordures.\n\n" +
          "**Textes contraints** : taille réduite puis compression SVG (`textLength`) pour ne jamais déborder des bordures ; sur les " +
          "formes complexes le texte suit la bordure (arcs inscrits du hexagone/octogone/losange, bords inclinés du triangle). " +
          "`radius` règle le rayon d'angle des formes à bords droits.\n\n" +
          "**Mix textuel** : le nom du pays reste en langue locale (Việt Nam, España) ; selon la forme s'y ajoutent la " +
          'région, un code fictif façon visa (`code`, ex. HAN · VN, `""` pour le masquer) et un n° de tampon. Le nom du ' +
          "site n'apparaît jamais sur un tampon, et un tampon ne porte **ni date ni mention douanière** — cette place " +
          "revient au motif.\n\n" +
          "Toujours une légère rotation (`tilt`, −3 à 2) quand le tampon est posé sur une page ou une photo ; `animate` pour " +
          "l'effet « coup de tampon ».\n\n" +
          "**Taille fluide** : `size` est la largeur *souhaitée*, pas un plancher — le tampon ne dépasse jamais son " +
          "conteneur et sa hauteur suit le ratio de la forme. Pour le faire varier avec l'écran, donner une largeur " +
          "fluide au conteneur (`width: clamp(…)`) plutôt que de calculer un `size` en JavaScript.",
      },
    },
  },
  argTypes: {
    worn: {
      options: ["light", "heavy", false],
      control: {
        type: "inline-radio",
        labels: { light: "light (défaut)", heavy: "heavy", false: "nette" },
      },
    },
  },
  args: { country: "Việt Nam", region: "Hanoï" },
};
export default meta;
type Story = StoryObj<typeof Stamp>;

export const Rond: Story = { args: { tilt: -3 } };
export const CartePostale: Story = {
  name: "Carte postale (rect)",
  args: { shape: "rect", ink: "blue", country: "Mexique", region: "Puebla" },
};
export const Ovale: Story = {
  args: { shape: "oval", ink: "green", country: "Maroc", region: "Fès" },
};
export const Hexagone: Story = {
  args: { shape: "hex", ink: "purple", country: "Grèce", region: "Náxos" },
};
export const Triangle: Story = {
  args: { shape: "triangle", ink: "red", country: "Pérou", region: "Lima" },
};
export const Losange: Story = {
  name: "Losange (diamond)",
  args: { shape: "diamond", ink: "green", country: "Thaïlande", region: "Bangkok" },
};
export const Octogone: Story = {
  args: { shape: "octagon", ink: "blue", country: "Italie", region: "Naples" },
};
export const Trapeze: Story = {
  name: "Trapèze",
  args: { shape: "trapeze", ink: "purple", country: "Liban", region: "Beyrouth" },
};
export const TimbrePoste: Story = {
  name: "Timbre-poste (postage)",
  args: { shape: "postage", ink: "red", country: "Japon", region: "Tōkyō" },
};
export const Cartouche: Story = {
  name: "Cartouche à ruban (banner)",
  args: {
    shape: "banner",
    ink: "green",
    country: "Éthiopie",
    region: "Addis-Abeba",
  },
};
export const MurDeTampons: Story = {
  name: "Mur de tampons",
  render: () => (
    <div
      style={{ display: "flex", gap: 28, flexWrap: "wrap", alignItems: "center", maxWidth: 900 }}
    >
      <Stamp country="Việt Nam" region="Hanoï" tilt={-3} size={150} />
      <Stamp shape="rect" ink="blue" country="Mexique" region="Puebla" tilt={2} size={200} />
      <Stamp shape="postage" ink="sepia" country="Japon" region="Tōkyō" tilt={1.5} size={140} />
      <Stamp shape="oval" ink="green" country="Maroc" region="Fès" tilt={-1.5} size={200} />
      <Stamp shape="triangle" ink="rust" country="Pérou" region="Lima" tilt={2} size={150} />
      <Stamp
        shape="banner"
        ink="red"
        country="Éthiopie"
        region="Addis-Abeba"
        tilt={-2}
        size={210}
      />
      <Stamp shape="hex" ink="purple" country="Grèce" region="Náxos" tilt={2} size={140} />
      <Stamp
        shape="diamond"
        ink="green"
        country="Thaïlande"
        region="Bangkok"
        tilt={-2.5}
        size={150}
      />
      <Stamp shape="octagon" ink="teal" country="Italie" region="Naples" tilt={1} size={150} />
      <Stamp
        shape="trapeze"
        ink="bordeaux"
        country="Liban"
        region="Beyrouth"
        tilt={-1}
        size={180}
      />
    </div>
  ),
};
export const Motifs: Story = {
  name: "Bibliothèque de motifs",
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
export const CartesDuMonde: Story = {
  name: "Cartes du monde",
  render: () => (
    <div
      style={{ display: "flex", gap: 28, flexWrap: "wrap", alignItems: "center", maxWidth: 900 }}
    >
      <Stamp country="Brésil" region="Bahia" ink="green" tilt={-2} size={150} />
      <Stamp shape="hex" ink="red" country="Inde" region="Jaipur" tilt={1.5} size={150} />
      <Stamp shape="oval" ink="blue" country="Sénégal" region="Dakar" tilt={-1} size={200} />
      <Stamp shape="postage" ink="purple" country="Norvège" region="Bergen" tilt={2} size={140} />
      <Stamp shape="rect" ink="red" country="Indonésie" region="Bali" tilt={-1.5} size={200} />
      <Stamp
        shape="octagon"
        ink="green"
        country="Nouvelle-Zélande"
        region="Wellington"
        tilt={1}
        size={150}
      />
    </div>
  ),
};
export const RayonDAngle: Story = {
  name: "Rayon d'angle",
  render: () => (
    <div style={{ display: "flex", gap: 28, flexWrap: "wrap", alignItems: "center" }}>
      <Stamp shape="rect" ink="blue" country="Mexique" region="Puebla" radius={0} size={180} />
      <Stamp shape="rect" ink="blue" country="Mexique" region="Puebla" size={180} />
      <Stamp shape="rect" ink="blue" country="Mexique" region="Puebla" radius={18} size={180} />
      <Stamp shape="hex" ink="purple" country="Grèce" region="Náxos" radius={12} size={140} />
      <Stamp shape="triangle" ink="red" country="Pérou" region="Lima" radius={14} size={150} />
    </div>
  ),
};
export const SymboleCentral: Story = {
  name: "Symbole custom",
  args: { children: <Icon icon={Utensils} /> },
};
export const NuancierDEncres: Story = {
  name: "Nuancier d'encres",
  render: () => (
    <div
      style={{ display: "flex", gap: 24, flexWrap: "wrap", alignItems: "center", maxWidth: 880 }}
    >
      <Stamp ink="red" country="Việt Nam" region="Hanoï" size={140} tilt={-2} />
      <Stamp ink="blue" country="Mexique" region="Puebla" size={140} tilt={1.5} />
      <Stamp ink="green" country="Maroc" region="Fès" size={140} tilt={-1} />
      <Stamp ink="purple" country="Grèce" region="Náxos" size={140} tilt={2} />
      <Stamp ink="sepia" country="Italie" region="Naples" size={140} tilt={-2.5} />
      <Stamp ink="teal" country="Japon" region="Tōkyō" size={140} tilt={1} />
      <Stamp ink="rust" country="Pérou" region="Lima" size={140} tilt={-1.5} />
      <Stamp ink="black" country="Liban" region="Beyrouth" size={140} tilt={2} />
      <Stamp ink="bordeaux" country="Thaïlande" region="Bangkok" size={140} tilt={-2} />
    </div>
  ),
};
export const NiveauxDUsure: Story = {
  name: "Niveaux d'usure",
  render: () => (
    <div style={{ display: "flex", gap: 32, flexWrap: "wrap", alignItems: "center" }}>
      <Stamp country="Việt Nam" region="Hanoï" worn={false} size={160} />
      <Stamp country="Việt Nam" region="Hanoï" size={160} />
      <Stamp country="Việt Nam" region="Hanoï" worn="heavy" size={160} />
      <Stamp shape="rect" ink="teal" country="Mexique" region="Puebla" worn={false} size={200} />
      <Stamp shape="rect" ink="teal" country="Mexique" region="Puebla" size={200} />
      <Stamp shape="rect" ink="teal" country="Mexique" region="Puebla" worn="heavy" size={200} />
    </div>
  ),
};
export const EncreNette: Story = { name: "Encre nette", args: { worn: false } };
export const CoupDeTampon: Story = { name: "Coup de tampon", args: { animate: true, tilt: 2 } };
