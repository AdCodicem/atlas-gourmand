import type { Meta, StoryObj } from "@storybook/react-vite";
import { Waypoint } from "@atlas-gourmand/ui";

const meta: Meta<typeof Waypoint> = {
  title: "Recette/Waypoint",
  component: Waypoint,
  parameters: {
    docs: {
      description: {
        component:
          "Le point d'étape d'une recette : **où ce plat se mange**. Une vignette de la mappemonde cadrée sur le lieu, " +
          "la punaise plantée à ses coordonnées réelles — penchée de l'angle que lui donne la graine du lieu, `angle` pour l'imposer —, et dessous le relevé — la ville, le pays, la latitude et la longitude " +
          "en degrés et minutes, comme on les note dans un carnet de route.\n\n" +
          "Sa place naturelle est la page recette, en tête de la colonne latérale ou sous le récit : c'est lui qui répond à " +
          "« d'où ça vient ». Cliquable (`onClick` ou `href`), il ouvre `AtlasMap` au même endroit — c'est son usage normal.\n\n" +
          "**La même carte que la mappemonde** : feuille, pli en huit, froissage léger et punaise sont partagés avec `AtlasMap` " +
          "(`map/sheet.module.css`), à la façon du `field.module.css` d'Input et Select. La géographie vient donc aussi de " +
          "`@atlas-gourmand/ui/world-map` ; sans cet import, la vignette montre le quadrillage et l'épingle reste juste. Le pays y prend l'encre de l'épingle (`ink`), et non la sienne : la vignette ne montre qu'un lieu, elle n'a pas à le situer dans un atlas colorié. " +
          "Papier et punaise relèvent de la même règle que sur la mappemonde — la matière photoréaliste d'un objet collé dans le carnet, jamais une surface d'UI — " +
          "et l'usure du papier s'efface de même sous `prefers-contrast: more`.\n\n" +
          '**Cadrage** : `frame="region"` (défaut) ouvre une fenêtre autour du lieu, assez large pour que le trait de côte ' +
          'reste lisible ; `frame="country"` recule jusqu\'au pays entier — utile quand le lieu ne dit rien à lui seul.\n\n' +
          "**Voix** : le lieu garde sa langue et ses diacritiques (« Hanoï », « Náxos », « Hồ Chí Minh-Ville »). " +
          "Le sur-titre est le seul texte en capitales — c'est un petit label, `--tracking-label`. " +
          "`note` est l'aparté manuscrit, à la première personne et au présent : « le trottoir de la rue Bát Đàn, 6 h du matin », " +
          "jamais une donnée touristique.\n\n" +
          "**Responsive** : comme tous les composants, il suit son *conteneur*. En colonne étroite la vignette se met au-dessus " +
          "du relevé ; dès 420px de large, elle passe à gauche et le relevé se range à côté.",
      },
    },
  },
  args: {
    place: "Hanoï",
    country: "Việt Nam",
    lat: 21.03,
    lon: 105.85,
  },
};
export default meta;
type Story = StoryObj<typeof Waypoint>;

export const Defaut: Story = {
  name: "Par défaut",
  render: (args) => (
    <div style={{ maxWidth: 520 }}>
      <Waypoint {...args} />
    </div>
  ),
};

export const EnColonne: Story = {
  name: "En colonne latérale",
  parameters: {
    docs: {
      description: {
        story:
          "Dans une colonne de 300px : la vignette passe au-dessus du relevé. Même composant, même code — " +
          "c'est la largeur du conteneur qui décide.",
      },
    },
  },
  render: (args) => (
    <div style={{ width: 300 }}>
      <Waypoint {...args} ink="red" note="le trottoir de la rue Bát Đàn, 6 h du matin" />
    </div>
  ),
};

export const CadrePays: Story = {
  name: "Cadré sur le pays",
  render: (args) => (
    <div style={{ maxWidth: 520 }}>
      <Waypoint
        {...args}
        frame="country"
        place="Náxos"
        country="Grèce"
        lat={37.1}
        lon={25.53}
        ink="blue"
      />
    </div>
  ),
};

export const Cliquable: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Avec `onClick` (ou `href`), le repère devient une vraie cible : il se soulève au survol comme une carte du " +
          "carnet, et mène à la mappemonde ouverte sur ce lieu.",
      },
    },
  },
  render: (args) => (
    <div style={{ maxWidth: 520 }}>
      <Waypoint
        {...args}
        place="Puebla"
        country="Mexique"
        lat={19.04}
        lon={-98.2}
        ink="purple"
        note="le marché couvert, un dimanche de novembre"
        onClick={() => {}}
      />
    </div>
  ),
};

export const SansRelevé: Story = {
  name: "Sans relevé ni sur-titre",
  render: (args) => (
    <div style={{ maxWidth: 420 }}>
      <Waypoint
        {...args}
        eyebrow=""
        coords={false}
        place="Lima"
        country="Pérou"
        lat={-12.05}
        lon={-77.04}
      />
    </div>
  ),
};
