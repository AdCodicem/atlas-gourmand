import type { Meta, StoryObj } from "@storybook/react-vite";
import { Polaroid, RecipeSteps, StoryCard, type RecipeStep } from "@atlas-gourmand/ui";
import { NotebookPen } from "lucide-react";
import { Icon } from "../icons";

const ROUTE: RecipeStep[] = [
  {
    title: "Le bouillon",
    duration: "3 h",
    body:
      "Fais griller à sec oignons et gingembre coupés en deux, jusqu'à ce qu'ils noircissent " +
      "légèrement. Ajoute-les à l'eau avec les os, l'anis et la cannelle. Trois heures de " +
      "frémissement, pas une ébullition.",
  },
  {
    title: "L'écume",
    body:
      "Écume régulièrement : un bouillon de phở se juge à sa clarté. Sale au nuoc-mâm en fin " +
      "de cuisson seulement.",
    note: "rue Bát Đàn, la patronne écumait toutes les vingt minutes sans jamais s'asseoir",
  },
  {
    title: "Les nouilles",
    duration: "30 s",
    body:
      "Trente secondes dans l'eau chaude pour les bánh phở, pas plus. Égoutte et répartis dans " +
      "les bols chauds.",
  },
  {
    title: "Le dressage",
    body:
      "Tranches de bœuf cru posées sur les nouilles — le bouillon brûlant les saisit. Herbes, " +
      "citron vert, et sers sans attendre.",
  },
];

const meta: Meta<typeof RecipeSteps> = {
  title: "Recette/RecipeSteps",
  component: RecipeSteps,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "La route à suivre : les étapes de la recette tracées comme un itinéraire sur une carte " +
          "— jalons numérotés cerclés à l'encre, reliés par le pointillé du carnet, qui s'arrête " +
          "au dernier geste.\n\n" +
          "**Une étape = un geste.** `title` tient en deux ou trois mots et nomme le geste " +
          "(« Le bouillon », « L'écume »), il ne résume pas la phrase qui suit ; il est facultatif " +
          "quand le geste se suffit à lui-même. `body` est écrit au tutoiement, à l'impératif, " +
          "dans la voix du voyageur qui montre — jamais la prose neutre d'une fiche technique. " +
          "Deux gestes qui se suivent dans le temps font deux étapes.\n\n" +
          "**Durée.** `duration` annonce le temps de l'étape (« 3 h », « une nuit au frais »), " +
          "c'est une annotation lue avant de se lancer, pas un minuteur : pas de compte à rebours, " +
          "pas d'icône. Ne la poser que si elle change l'organisation ; ne pas la répéter dans le " +
          "`body`.\n\n" +
          "**Aparté.** `note` est la ligne manuscrite du carnet : ce qu'on a appris sur place, " +
          "une nuance ou un souvenir, jamais une consigne de plus (celle-là appartient au `body`). " +
          "Une seule par recette ou presque — c'est un aparté, pas un refrain.\n\n" +
          "**Objet collé.** `aside` accueille ce qu'on épingle sur l'étape : un `Polaroid` du " +
          "geste — l'oignon juste avant qu'il noircisse, la couleur exacte du bouillon —, ou une " +
          "`StoryCard` quand l'anecdote mérite sa feuille. Il se pose sous la consigne, hors de sa " +
          "mesure : il porte sa propre largeur (`width` sur le Polaroid). Ces objets-là s'inclinent " +
          "et se fixent, la route non. Une ou deux étapes par recette, jamais toutes — un carnet " +
          "dont chaque page est punaisée ne raconte plus rien. Entre `note` et `aside`, trancher au " +
          "poids de l'aparté : une ligne manuscrite pour la nuance, une feuille pour le souvenir.\n\n" +
          "**Numérotation.** `start` reprend la route en cours de chemin quand elle est scindée " +
          "en deux temps (« La veille » / « Le jour même ») : chaque tronçon reste une liste " +
          "ordonnée, la numérotation ne repart pas à 1.\n\n" +
          "Le composant ne porte pas le titre de section — l'écran pose son propre « La route à " +
          "suivre » au-dessus. La route ne s'incline pas : c'est du texte de recette, pas un objet " +
          "collé dans le carnet.",
      },
    },
  },
  args: { steps: ROUTE },
};
export default meta;
type Story = StoryObj<typeof RecipeSteps>;

export const Route: Story = { name: "La route à suivre" };

export const SansAnnotations: Story = {
  name: "Gestes seuls",
  args: { steps: ROUTE.map(({ title, body }) => ({ title, body })) },
};

export const SansTitres: Story = {
  name: "Sans titre d'étape",
  args: { steps: ROUTE.map(({ body }) => ({ body })) },
};

export const Reprise: Story = {
  name: "Reprise (le jour même)",
  args: { steps: ROUTE.slice(2), start: 3 },
};

export const ObjetsColles: Story = {
  name: "Photo du geste et note du carnet",
  parameters: {
    docs: {
      description: {
        story:
          "Ce qu'on a épinglé en chemin : la photo du geste au moment où il bascule, et la feuille " +
          "arrachée quand l'anecdote dépasse la ligne manuscrite. Deux étapes sur quatre en portent " +
          "ici — au-delà, la route disparaît sous les objets.",
      },
    },
  },
  args: {
    steps: [
      {
        ...ROUTE[0],
        aside: (
          <Polaroid
            width={230}
            tilt={-2}
            attach="tape"
            ink="sepia"
            caption="juste avant qu'ils noircissent"
            imageNote="oignons et gingembre sur la flamme"
          />
        ),
      },
      {
        ...ROUTE[1],
        note: undefined,
        aside: (
          <StoryCard
            title="Ce qu'on m'a montré"
            icon={<Icon icon={NotebookPen} size={22} />}
            place="Hà Nội, mars 2026"
            attach="pin"
            style={{ maxWidth: 440 }}
          >
            La patronne de la rue Bát Đàn écumait toutes les vingt minutes, sans jamais s'asseoir.
            Un bouillon trouble, m'a-t-elle dit, c'est un bouillon qu'on a laissé bouillir — le
            reste n'est qu'une affaire de patience.
          </StoryCard>
        ),
      },
      ROUTE[2],
      ROUTE[3],
    ],
  },
};

export const ColonneEtroite: Story = {
  name: "En colonne étroite",
  parameters: {
    docs: {
      description: {
        story:
          "Sous 480px de conteneur — et non de viewport — les jalons rétrécissent et la route se " +
          "resserre : la même recette dans une colonne latérale d'un écran large se compacte pareil.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 320 }}>
        <Story />
      </div>
    ),
  ],
};
