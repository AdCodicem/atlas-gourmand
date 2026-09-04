import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { StampAction } from "@atlas-gourmand/ui";
import { Stamp as StampIcon } from "lucide-react";
import { Icon } from "../icons";

const meta: Meta<typeof StampAction> = {
  title: "Recette/StampAction",
  component: StampAction,
  parameters: {
    docs: {
      description: {
        component:
          "**Le tampon se gagne.** C'est le dernier bloc d'une page recette : tant que le plat n'a pas été " +
          "cuisiné, l'emplacement du carnet reste vide — un rectangle en pointillés — et l'invite occupe la " +
          "place à côté. Au clic, le tampon du pays vient s'écraser dans l'emplacement (usure `heavy`, double " +
          "frappe fantôme) pendant que la feuille encaisse le coup, puis la date s'écrit à la main.\n\n" +
          "**Règle de page** : une recette qui porte ce bloc n'affiche aucun autre tampon — ni dans son " +
          "en-tête, ni ailleurs. Un tampon déjà posé en haut de page viderait le geste de son sens ; le " +
          "tampon du pays reste sur les cartes de listing, où il situe la recette au lieu de la valider.\n\n" +
          "**Le geste ne s'annule pas** : un carnet ne se dé-tamponne pas. Le bouton ne revient jamais, et " +
          "rouvrir une recette déjà tamponnée montre le tampon posé sans rejouer la frappe.\n\n" +
          "**Bouton secondaire, toujours.** La page recette garde son unique primaire pour la liste de " +
          "courses ; l'emplacement vide suffit à porter l'invitation.\n\n" +
          "**Rien ne l'encadre.** Le bloc se pose à même la page — un cadre en ferait une carte de plus, " +
          "et les pointillés de l'emplacement disent déjà qu'il manque quelque chose. Dans une page à deux " +
          "colonnes, il ferme la colonne de lecture : posé en pleine largeur sous une colonne latérale plus " +
          "haute, il passerait derrière elle.\n\n" +
          "**Voix** : tutoiement et question courte (« Tu l'as faite ? »), jamais un ordre ni une promesse de " +
          "récompense. L'annotation est manuscrite, au passé et à la première personne implicite : " +
          "« goûtée le 4 septembre 2026 ». Elle vit à côté du tampon, jamais dessus — un tampon ne porte ni " +
          "date ni mention, seulement le motif du pays.\n\n" +
          "**Piloté ou non** : sans `stamped`, le composant garde son propre état — pratique pour une " +
          "démo isolée. Avec `stamped`, c'est l'écran qui décide, et le même tampon peut alors nourrir le " +
          "profil et marquer les `RecipeCard` (`cooked`) des listings.\n\n" +
          "**Responsive** : le bloc suit son conteneur. Sous 420px de large, l'emplacement passe au-dessus " +
          "de l'invite au lieu de se ranger à côté.",
      },
    },
  },
  args: {
    country: "Việt Nam",
    region: "Hanoï",
    icon: <Icon icon={StampIcon} />,
  },
};
export default meta;
type Story = StoryObj<typeof StampAction>;

export const Defaut: Story = {
  name: "Par défaut",
  parameters: {
    docs: {
      description: {
        story: "Clique : le tampon tombe. Recharge la story pour retrouver le carnet vierge.",
      },
    },
  },
  render: (args) => (
    <div style={{ maxWidth: 620 }}>
      <StampAction {...args} />
    </div>
  ),
};

export const DejaTamponne: Story = {
  name: "Déjà tamponné",
  parameters: {
    docs: {
      description: {
        story:
          "L'état d'arrivée, tel qu'on le retrouve en rouvrant la recette : le tampon est posé, la date " +
          "est écrite, et rien n'invite plus à cliquer. Aucune animation ne rejoue.",
      },
    },
  },
  args: { stamped: true, note: "goûtée le 4 septembre 2026" },
  render: (args) => (
    <div style={{ maxWidth: 620 }}>
      <StampAction {...args} />
    </div>
  ),
};

export const EnColonne: Story = {
  name: "En colonne étroite",
  parameters: {
    docs: {
      description: {
        story:
          "Dans une colonne de 320px, l'emplacement passe au-dessus de l'invite et le tampon se pose plus " +
          "petit. Même composant, même code — c'est la largeur du conteneur qui décide.",
      },
    },
  },
  args: { size: 120 },
  render: (args) => (
    <div style={{ width: 320 }}>
      <StampAction {...args} />
    </div>
  ),
};

export const Pilote: Story = {
  name: "Piloté par l'écran",
  parameters: {
    docs: {
      description: {
        story:
          "`stamped` + `onStamp` : l'écran tient l'état, le composant ne bascule que lorsqu'on le lui dit. " +
          "C'est ce branchement qui permet au même geste d'incrémenter le carnet du profil.",
      },
    },
  },
  render: (args) => {
    const [stamped, setStamped] = useState(false);
    return (
      <div style={{ maxWidth: 620 }}>
        <StampAction {...args} stamped={stamped} onStamp={() => setStamped(true)} />
        <p style={{ marginTop: 16, font: "15px var(--font-body)", color: "var(--text-muted)" }}>
          état de l'écran : {stamped ? "tamponné" : "en attente"}
        </p>
      </div>
    );
  },
};
