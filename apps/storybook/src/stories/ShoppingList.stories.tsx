import type { Meta, StoryObj } from "@storybook/react-vite";
import { addToBasket, DEMO_PANTRY, ShoppingList, type Ingredient } from "@atlas-gourmand/ui";

const opts = { pantry: DEMO_PANTRY };

/** Le phở, pour 4 — tel qu'il sort de la page recette. */
const PHO: Ingredient[] = [
  { ref: "nouilles-banh-pho", qty: 400, unit: "g" },
  { ref: "gite-de-boeuf", qty: 300, unit: "g", prep: "à trancher fin" },
  { ref: "gingembre", qty: 60, unit: "g" },
  { ref: "anis-etoile", qty: 3 },
  { ref: "nuoc-mam", qty: 3, unit: "c. à s." },
  { ref: "citron-vert", qty: 2 },
];

/** Une autre recette, plus tard : trois denrées lui sont communes. */
const CEVICHE: Ingredient[] = [
  { ref: "citron-vert", qty: 8 },
  { ref: "oignon", qty: 1, prep: "en fines lamelles" },
  { ref: "gingembre", qty: 0.02, unit: "kg" },
  { ref: "piment-oiseau", qty: 2, note: "le plus rouge" },
];

const meta: Meta<typeof ShoppingList> = {
  title: "Explorer/ShoppingList",
  component: ShoppingList,
  parameters: {
    docs: {
      description: {
        component:
          "La liste de courses affiche un panier déjà fusionné (`addToBasket`) : une ligne par " +
          "denrée, quelles que soient les recettes qui l'ont apportée. Les articles cochés sont barrés.\n\n" +
          "**Ce que la fusion regroupe.** La clé est la `ref` de la denrée, jamais le nom écrit : " +
          "deux recettes qui n'orthographient pas pareil le même bœuf tombent sur la même ligne, " +
          "et c'est le nom du catalogue qui s'affiche — au marché on cherche la denrée, pas la " +
          "formulation d'une recette. Le geste (`prep`) reste sur la page recette ; le critère " +
          "d'achat (`note`) suit, et les critères distincts se cumulent en italique.\n\n" +
          "**Unités.** Ce qui se convertit s'additionne (g ↔ kg, ml ↔ cl/dl/l) ; le reste cohabite " +
          "sur la ligne — « 300 g + 2 tranches ». Une cuillère n'est pas un volume : elle ne se " +
          "fond pas dans les millilitres. Rien n'est arrondi à l'ajout, seulement à l'affichage — " +
          "trois tiers de cuillère font une cuillère, pas trois quarts.\n\n" +
          "**Ajouter, retirer.** Chaque ajout s'additionne : repasser sur une recette y remet la " +
          "même dose. `onRemove` pose le retrait au bout de chaque ligne et `onClear` le " +
          "« tout effacer » en pied de liste — sans eux la liste ne peut que grandir.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 380 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    items: addToBasket([], PHO, opts),
    onRemove: () => {},
    onClear: () => {},
  },
};
export default meta;
type Story = StoryObj<typeof ShoppingList>;

export const UneRecette: Story = { name: "Une recette" };

export const DeuxRecettes: Story = {
  name: "Deux recettes additionnées",
  parameters: {
    docs: {
      description: {
        story:
          "Le phở puis un ceviche. Les citrons verts passent de 2 à 10, le gingembre additionne " +
          "60 g et 0,02 kg en 80 g, et le piment arrive avec son critère d'achat. Les denrées que " +
          "les deux recettes ne partagent pas gardent leur ligne.",
      },
    },
  },
  args: { items: addToBasket(addToBasket([], PHO, opts), CEVICHE, opts) },
};

export const Doublee: Story = {
  name: "La même recette, deux fois",
  parameters: {
    docs: {
      description: {
        story: "Chaque ajout s'additionne — on repasse la commande, on ne la remplace pas.",
      },
    },
  },
  args: { items: addToBasket(addToBasket([], PHO, opts), PHO, opts) },
};

export const Vide: Story = {
  name: "Liste vide",
  args: { items: [] },
};

export const SansRetrait: Story = {
  name: "Sans retrait ni effacement",
  parameters: {
    docs: {
      description: {
        story:
          "Sans `onRemove` ni `onClear`, la liste se contente d'être cochée : ni croix au bout " +
          "des lignes, ni pied de liste.",
      },
    },
  },
  args: { onRemove: undefined, onClear: undefined },
};
