import type { Meta, StoryObj } from "@storybook/react-vite";
import { IngredientList, DEMO_INGREDIENTS, DEMO_INGREDIENT_GROUPS } from "@atlas-gourmand/ui";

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
          "**Unité facultative.** `unit` ne sert qu'aux vraies unités de mesure (g, ml, c. à s., botte…). " +
          "Une denrée qui se compte à la pièce n'en porte pas : le nombre reste seul et c'est le nom qui " +
          "s'accorde — « 2 citrons verts », pas « 2 citrons citron vert ». L'accord suit les règles " +
          "françaises jusqu'à la première préposition ou parenthèse (« bâtons de cannelle », " +
          "« œufs (pour le bò tái) ») ; `plural` reprend la main sur les appositions que la règle " +
          "sur-accorderait (« piments oiseau »).\n\n" +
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
          "**Variantes.** `alternatives: [{ name, qty?, unit?, note? }]` déplie une ligne par option, " +
          "chacune avec sa quantité recalculée et sa nuance : le choix se fait informé, sans avoir à basculer " +
          "pour découvrir ce qu'on obtient. La puce tombe dans la même gouttière que les cases FACULTATIF — " +
          "une seule colonne de décision, on choisit à gauche et on lit à droite. " +
          "La variante peut porter sa propre quantité (½ c. à c. de Cayenne pour 1 c. à c. d'Espelette) " +
          "ou hériter de celle de l'ingrédient ; `note` sert la nuance qui aide à choisir " +
          "(« plus fort », « sans poisson »), jamais un jugement. " +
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
  args: { ingredients: DEMO_INGREDIENTS, baseServings: 4 },
};
export default meta;
type Story = StoryObj<typeof IngredientList>;

export const QuatrePersonnes: Story = { name: "Pour 4 (base)", args: { servings: 4 } };
export const SixPersonnes: Story = { name: "Pour 6 (recalculée)", args: { servings: 6 } };
export const DeuxPersonnes: Story = { name: "Pour 2 (fractions)", args: { servings: 2 } };

export const SansUnite: Story = {
  name: "Denrées comptées à la pièce",
  args: {
    servings: 6,
    ingredients: [
      { name: "citron vert", qty: 2 },
      { name: "oignon", qty: 2 },
      { name: "bâton de cannelle", qty: 1 },
      { name: "piment oiseau", qty: 2, plural: "piments oiseau" },
      { name: "œuf (pour le bò tái)", qty: 1.33, calibre: true },
      { name: "gingembre frais", qty: 60, unit: "g" },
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
          "denrée qu'on peut couper garde ses fractions.",
      },
    },
  },
  args: {
    baseServings: 4,
    servings: 5,
    ingredients: [
      { name: "œuf", qty: 1, calibre: true },
      { name: "tomate", qty: 3, calibre: "f" },
      { name: "oignon", qty: 4, calibre: true },
      { name: "anis étoilé", qty: 3, whole: true },
      { name: "bâton de cannelle", qty: 1 },
      { name: "citron vert", qty: 2 },
      { name: "gingembre frais", qty: 60, unit: "g" },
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
      { name: "coriandre & basilic thaï", qty: 1, unit: "botte" },
      { name: "germes de soja", qty: 150, unit: "g" },
      { name: "piment oiseau", qty: 2, plural: "piments oiseau", optional: true },
      {
        name: "crevettes séchées",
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
        name: "piment d'Espelette",
        qty: 1,
        unit: "c. à c.",
        note: "le plus doux",
        alternatives: [
          { name: "piment de Cayenne", qty: 0.5, unit: "c. à c.", note: "plus fort" },
          { name: "paprika fumé", qty: 2, unit: "c. à c.", note: "fumé, pas piquant" },
        ],
      },
      {
        name: "nuoc-mâm",
        qty: 3,
        unit: "c. à s.",
        alternatives: [{ name: "sauce soja claire", note: "sans poisson" }],
      },
      { name: "gingembre frais", qty: 60, unit: "g" },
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
      { name: "coriandre & basilic thaï", qty: 1, unit: "botte" },
      {
        name: "piment oiseau",
        qty: 2,
        plural: "piments oiseau",
        optional: true,
        alternatives: [{ name: "piment de Cayenne", qty: 0.5, unit: "c. à c.", note: "plus fort" }],
      },
    ],
  },
};
