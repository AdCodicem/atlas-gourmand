import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  IngredientList,
  DEMO_INGREDIENTS,
  DEMO_INGREDIENT_GROUPS,
  DEMO_PANTRY,
} from "@atlas-gourmand/ui";

const meta: Meta<typeof IngredientList> = {
  title: "Recette/IngredientList",
  component: IngredientList,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Liste d'ingrédients à quantités recalculées — arrondis intelligents " +
          "(1,33 œuf → « 1 gros œuf », 666 g → 670 g, 1500 ml → 1,5 l), fractions ½ ¼ ⅓, pluriels français.\n\n" +
          "**Catalogue.** Une ligne ne cite pas une denrée, elle la référence : `ref` pointe vers " +
          "une entrée du `pantry` (`{ name, aisle, plural?, whole?, calibre? }`), qui fournit le nom " +
          "et les accords. C'est cette clé, et non le nom écrit, qui réunit deux recettes dans la " +
          "liste de courses — « gîte de bœuf » ici et « bœuf à fondue » ailleurs s'additionnent " +
          'si les deux portent `ref: "gite-de-boeuf"`. La recette garde le dernier mot : un `name` ' +
          "écrit sur la ligne l'emporte sur celui du catalogue (l'orthographe du carnet gagne), " +
          "comme un `whole`/`calibre` posé sur place.\n\n" +
          "**Commentaires.** Ce qui n'est pas la denrée sort du nom et s'écrit en italique à côté. " +
          "`prep` porte le geste ou l'usage propres à cette recette (« à trancher fin », " +
          "« pour le bò tái ») et ne suit jamais au panier — on n'achète pas du bœuf tranché fin. " +
          "`note` porte le critère d'achat (« bien mûre », « le plus doux ») : il vaut pour la denrée " +
          "elle-même, la liste de courses le reprend. Écrire « gîte de bœuf à trancher fin » dans le " +
          "nom est un bug : la denrée devient introuvable pour le panier.\n\n" +
          "**Unité facultative.** `unit` ne sert qu'aux vraies unités de mesure (g, ml, c. à s., botte…). " +
          "Une denrée qui se compte à la pièce n'en porte pas : le nombre reste seul et c'est le nom qui " +
          "s'accorde — « 2 citrons verts », pas « 2 citrons citron vert ». L'accord suit les règles " +
          "françaises jusqu'à la première préposition ou parenthèse (« bâtons de cannelle ») ; " +
          "`plural` reprend la main sur les appositions que la règle sur-accorderait " +
          "(« piments oiseau »), et vit au catalogue puisqu'il est vrai de la denrée.\n\n" +
          "**Denrées entières et calibres.** `whole: true` marque ce qui ne se coupe pas en " +
          "deux : arrondi à l'entier, jamais moins d'une pièce, et rien d'autre — la badiane " +
          "n'a pas de taille, « 4 anis étoilés » se suffit. `calibre` s'ajoute pour ce qui se " +
          "vend en calibres : l'écart d'arrondi se rattrape alors sur la taille, « 1 gros œuf » " +
          "quand on arrondit vers le bas, « 3 petits œufs » vers le haut, rien en deçà d'un " +
          "sixième de pièce où la taille ne se verrait pas. `calibre` implique `whole` ; " +
          '`calibre: "f"` accorde au féminin (« 1 grosse tomate »).\n\n' +
          "**Catégories.** Passer des groupes `{ title, items }` au lieu d'une liste plate quand la recette " +
          "comporte des sous-préparations (bouillon, sauce d'accompagnement, garniture de service). " +
          "Le titre est manuscrit, en minuscules et introduit par « Pour… » — c'est une annotation du carnet, " +
          "pas un label d'interface : pas de capitales, pas d'inclinaison. " +
          "Le `note` optionnel accueille l'aparté du voyageur (« à lancer la veille »). " +
          "Tous les groupes partagent le même `baseServings` : le stepper recalcule la recette entière, " +
          "jamais une sous-préparation isolée.\n\n" +
          "**Facultatif.** `optional: true` pose le micro-label FACULTATIF et une case à cocher : décoché, " +
          "l'ingrédient passe en encre estompée et sort de `onSelectionChange` (la liste de courses peut suivre). " +
          "Sur un `IngredientGroup`, une seule case couvre toute la sous-préparation — ne pas répéter " +
          "`optional` sur chacune de ses lignes.\n\n" +
          "**Variantes.** `alternatives: [{ ref, name?, qty?, unit?, note? }]` déplie une ligne par option, " +
          "chacune avec sa quantité recalculée et sa nuance : le choix se fait informé, sans avoir à basculer " +
          "pour découvrir ce qu'on obtient. La puce tombe dans la même gouttière que les cases FACULTATIF — " +
          "une seule colonne de décision, on choisit à gauche et on lit à droite. " +
          "La variante porte sa propre `ref` (c'est une autre denrée, elle ira au panier sous son nom) " +
          "et peut porter sa propre quantité (½ c. à c. de Cayenne pour 1 c. à c. d'Espelette) " +
          "ou hériter de celle de l'ingrédient ; `note` sert la nuance qui aide à choisir " +
          "(« plus fort », « sans poisson »), jamais un jugement. Elle n'hérite ni du `plural` " +
          "ni du `prep` de l'ingrédient : le nom a changé, le geste aussi. " +
          "Un ingrédient à la fois `optional` et à variantes ne porte pas de case à cocher : " +
          "« sans … » devient simplement la dernière option du groupe.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 420 }}>
        <Story />
      </div>
    ),
  ],
  args: { ingredients: DEMO_INGREDIENTS, pantry: DEMO_PANTRY, baseServings: 4 },
};
export default meta;
type Story = StoryObj<typeof IngredientList>;

export const QuatrePersonnes: Story = { name: "Pour 4 (base)", args: { servings: 4 } };
export const SixPersonnes: Story = { name: "Pour 6 (recalculée)", args: { servings: 6 } };
export const DeuxPersonnes: Story = { name: "Pour 2 (fractions)", args: { servings: 2 } };

export const Commentaires: Story = {
  name: "Geste, usage et critère d'achat",
  parameters: {
    docs: {
      description: {
        story:
          "Le nom de la ligne ne dit que la denrée — c'est lui qui part au panier et qui s'y " +
          "additionne. Tout le reste s'écrit en italique à côté : le geste et l'usage (`prep`, " +
          "« à trancher fin », « pour le bò tái »), qui restent sur la page ; le critère d'achat " +
          "(`note`, « bien mûr »), qui suit la denrée jusqu'au marché. Sur la dernière ligne les " +
          "deux se suivent, le critère d'abord.",
      },
    },
  },
  args: {
    servings: 4,
    ingredients: [
      { ref: "gite-de-boeuf", qty: 300, unit: "g", prep: "à trancher fin" },
      { ref: "oeuf", qty: 1.33, prep: "pour le bò tái" },
      { ref: "oignon", qty: 2, prep: "à griller à sec" },
      { ref: "tomate", qty: 3, note: "bien mûre", prep: "en quartiers" },
    ],
  },
};

export const SansUnite: Story = {
  name: "Denrées comptées à la pièce",
  args: {
    servings: 6,
    ingredients: [
      { ref: "citron-vert", qty: 2 },
      { ref: "oignon", qty: 2 },
      { ref: "baton-cannelle", qty: 1 },
      { ref: "piment-oiseau", qty: 2 },
      { ref: "oeuf", qty: 1.33, prep: "pour le bò tái" },
      { ref: "gingembre", qty: 60, unit: "g" },
    ],
  },
};

export const Calibres: Story = {
  name: "Denrées entières et calibres",
  parameters: {
    docs: {
      description: {
        story:
          "Recette de base pour 4, servie à 5 : tout est multiplié par 1,25 et rien de tout cela " +
          "ne se coupe. L'écart d'arrondi se lit alors sur la taille demandée — 1 œuf devient 1,25, " +
          "donc « 1 gros œuf » ; 3 tomates deviennent 3,75, donc « 4 petites tomates ». " +
          "Seulement au-delà d'un sixième de pièce : 4 oignons pour 5 tombent juste à 5, le nombre " +
          "reste nu. La badiane n'a pas de calibre (`whole` sans `calibre`), ses 3,75 se servent en " +
          "4 étoiles sans qualificatif. En bas, la cannelle et le citron vert rappellent qu'une " +
          "denrée qu'on peut couper garde ses fractions. Aucune de ces lignes ne dit comment elle " +
          "se compte : `whole` et `calibre` sont vrais de la denrée, ils vivent au catalogue.",
      },
    },
  },
  args: {
    baseServings: 4,
    servings: 5,
    ingredients: [
      { ref: "oeuf", qty: 1 },
      { ref: "tomate", qty: 3 },
      { ref: "oignon", qty: 4, calibre: true },
      { ref: "anis-etoile", qty: 3 },
      { ref: "baton-cannelle", qty: 1 },
      { ref: "citron-vert", qty: 2 },
      { ref: "gingembre", qty: 60, unit: "g" },
    ],
  },
};

export const Groupes: Story = {
  name: "Par sous-préparation",
  args: { ingredients: DEMO_INGREDIENT_GROUPS, servings: 4 },
};

export const GroupesRecalcules: Story = {
  name: "Par sous-préparation, pour 8",
  args: { ingredients: DEMO_INGREDIENT_GROUPS, servings: 8 },
};

export const GroupesRepliables: Story = {
  name: "Groupes repliables",
  args: {
    ingredients: [
      DEMO_INGREDIENT_GROUPS[0],
      DEMO_INGREDIENT_GROUPS[1],
      { ...DEMO_INGREDIENT_GROUPS[2], defaultOpen: false },
    ],
    servings: 4,
    collapsible: true,
  },
};

export const GroupesSansCompte: Story = {
  name: "Groupes sans compteur",
  args: { ingredients: DEMO_INGREDIENT_GROUPS, servings: 4, showCounts: false },
};

export const Facultatifs: Story = {
  name: "Ingrédients facultatifs",
  args: {
    servings: 4,
    ingredients: [
      { ref: "coriandre-basilic", qty: 1, unit: "botte" },
      { ref: "germes-de-soja", qty: 150, unit: "g" },
      { ref: "piment-oiseau", qty: 2, optional: true },
      {
        ref: "crevettes-sechees",
        qty: 1,
        unit: "c. à c.",
        optional: true,
        defaultIncluded: false,
      },
    ],
  },
};

export const Variantes: Story = {
  name: "Variantes au choix",
  args: {
    servings: 4,
    ingredients: [
      {
        ref: "piment-espelette",
        qty: 1,
        unit: "c. à c.",
        note: "le plus doux",
        alternatives: [
          { ref: "piment-cayenne", qty: 0.5, unit: "c. à c.", note: "plus fort" },
          { ref: "paprika-fume", qty: 2, unit: "c. à c.", note: "fumé, pas piquant" },
        ],
      },
      {
        ref: "nuoc-mam",
        qty: 3,
        unit: "c. à s.",
        alternatives: [{ ref: "sauce-soja", note: "sans poisson" }],
      },
      { ref: "gingembre", qty: 60, unit: "g" },
    ],
  },
};

export const GroupeFacultatif: Story = {
  name: "Sous-préparation facultative",
  args: { ingredients: DEMO_INGREDIENT_GROUPS, servings: 4, collapsible: true },
};

export const FacultatifAVariantes: Story = {
  name: "Facultatif à variantes",
  args: {
    servings: 4,
    ingredients: [
      { ref: "coriandre-basilic", qty: 1, unit: "botte" },
      {
        ref: "piment-oiseau",
        qty: 2,
        optional: true,
        alternatives: [{ ref: "piment-cayenne", qty: 0.5, unit: "c. à c.", note: "plus fort" }],
      },
    ],
  },
};
