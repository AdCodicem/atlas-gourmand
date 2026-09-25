import type { CSSProperties, ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Photo } from "@atlas-gourmand/ui";
import hoanKiem from "../assets/photos/hoan-kiem.jpg";
import phoBo from "../assets/photos/pho-bo.jpg";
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
          "Une image collée dans le carnet, sans le cadre du Polaroid : un tirage, une page de magazine arrachée, " +
          "une vieille carte postale rapportée du voyage. S'utilise à côté d'un récit (`StoryCard`) ou d'un repère de lieu (`Waypoint`), " +
          "pour montrer l'endroit plutôt que le plat — le plat, c'est le Polaroid. " +
          "L'image garde ses proportions, sauf `ratio` qui la recadre ; `width` (300 px par défaut) reste bornée par la colonne. " +
          "Sans `image`, le placeholder rayé « [croquis : …] » — l'imagerie de la marque reste le croquis de carnet.\n\n" +
          "**Bords** (`edge`) : `cut` (coupé net, défaut), `crumpled` (bords froissés, centre lisible — les plis courent dans une bande " +
          "le long des bords et s'effacent vers le centre, le contour gondole à peine) ou `torn` (page de magazine arrachée : " +
          "un seul côté déchiré, les trois autres nets, et entre la déchirure de l'image et celle du papier une frange crème fibreuse). " +
          '`edgeLevel="heavy"` élargit la bande froissée ou creuse la morsure. Un seul côté arraché, jamais deux : `tornSide` le choisit, ' +
          "sinon la graine.\n\n" +
          '**Vieille carte postale** (`postcard`, `true`/`"light"` ou `"heavy"`) : couleurs passées et virage sépia, marge crème aux bords ' +
          "dentelés, bords jaunis et rousseurs, coins arrondis et usés. Elle se combine avec tout bord — arrachée, le côté déchiré remplace " +
          "la dentelure ; froissée, les plis courent sur toute la carte, marge comprise (le carton se casse sans gondoler).\n\n" +
          "**Deux légendes, deux voix.** `caption` est écrite à la main, au marqueur, _sur la page_ sous la photo — minuscules, " +
          "voix de l'explorateur, comme notée le soir même : « le lac, avant que la ville se réveille ». `postcardCaption` est " +
          "_imprimée_ sur la carte, dans la marge sous l'image, en petites capitales : le lieu d'abord, puis ce qu'on voit — " +
          "« HÀ NỘI — Le lac Hoàn Kiếm ». Elle n'existe que sur une carte postale. Les noms de lieux gardent leurs diacritiques.\n\n" +
          "**Fixations** : la même API que le Polaroid (`attach`, `attachAt`, `attachInk`, `attachFinish`, `attachAngle`) — le trombone " +
          "pince le bord de la photo et en dépasse d'un tiers. Deux fixations au plus, du même type : `corners` ou `diagonal`. " +
          "Elles se posent sur la photo, jamais sous la légende manuscrite. Laisser de la place au-dessus : le trombone dépasse du bord haut.\n\n" +
          "Tout ce qui varie — côté arraché, dents, frange, ondulation, plis, crans, rousseurs — dérive d'une graine tirée du contenu " +
          "(légendes, note, texte alternatif) : la même photo s'use toujours pareil. Ces effets sont réservés à `Photo` : le Polaroid " +
          "n'a ni froissage ni vieillissement.\n\n" +
          "Plis, fibres, jaunissement, rousseurs et virage relèvent de la règle des objets collés : seule la matière photoréaliste " +
          "d'un objet collé dans le carnet échappe à « pas de dégradés, pas de transparence », jamais une surface d'UI. Ils disparaissent " +
          "sous `prefers-contrast: more` — la photo retrouve ses vraies couleurs ; les découpes (déchirure, frange, dentelure, coins) restent. " +
          "Objet « collé » : il accepte un `tilt` (−3 à 2°, tokens `--tilt-1..3`), réservé comme toujours aux objets collés.",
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

/** Rangée de photos, avec la place au-dessus pour les fixations qui dépassent. */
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

export const ParDefaut: Story = { name: "Par défaut" };

export const SansImage: Story = {
  name: "Sans image (croquis)",
  args: {
    image: undefined,
    alt: undefined,
    imageNote: "le lac Hoàn Kiếm, la tour au milieu",
    caption: "à redessiner au retour",
  },
};

export const Bords: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Coupé net, froissé et arraché, en léger puis en appuyé. Le centre d'une photo froissée reste lisible ; " +
          "une page arrachée ne l'est que d'un côté.",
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

export const PageArrachee: Story = {
  name: "Page arrachée, quatre côtés",
  parameters: {
    docs: {
      description: {
        story:
          "`tornSide` choisit le côté arraché ; sans lui, la graine décide. Entre la déchirure de l'image et celle du papier, " +
          "la frange crème — plus large en « heavy ».",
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

export const CartePostale: Story = {
  name: "Vieille carte postale",
  parameters: {
    docs: {
      description: {
        story:
          "Virage sépia, marge crème dentelée, bords jaunis, rousseurs et coins usés ; « heavy » a passé plus d'années " +
          "au fond d'une boîte. La légende imprimée se lit dans la marge, sous l'image.",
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

export const Combinaisons: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Carte postale arrachée : le côté déchiré remplace la dentelure, les trois autres la gardent. " +
          "Carte postale froissée : les plis courent sur toute la bordure, marge comprise.",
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

export const Fixations: Story = {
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

export const LegendeManuscrite: Story = {
  name: "Légende manuscrite",
  parameters: {
    docs: {
      description: {
        story:
          "Écrite sur la page, sous la photo — au marqueur, en minuscules, voix de l'explorateur. Neuf encres, " +
          "charbon par défaut ; l'inclinaison est tirée du texte.",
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

export const ColonneEtroite: Story = {
  name: "Colonne étroite (280 px)",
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

export const Large: Story = {
  name: "Large (600 px)",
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
