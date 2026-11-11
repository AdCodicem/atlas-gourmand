import {
  choiceSwaps,
  declineRecipe,
  dietChoice,
  dietsMet,
  defaultChoice,
  selectIngredients,
  type CutGaugeProps,
  type Declinable,
  type Declination,
  type DietConflict,
  type Ingredient,
  type IngredientAlternative,
  type IngredientChoice,
  type IngredientGroup,
} from "@atlas-gourmand/ui";
import hoanKiem from "../assets/photos/hoan-kiem.jpg";
import { pantry, recipes, type DemoRecipe } from "./data";
import type { EquipmentItem } from "./encyclopediaData";

/*
 * The recipe pages — everything a recipe's page shows, as data: its place, its story, its
 * ingredients, its steps, what the cooking mode adds to them. A declination is written as what
 * it changes to its mother (`Declination`): the near ones in a few lines, the far ones nearly
 * whole. `recipePage(id)` reads one whole, `adaptRecipe` follows the reader's choice into it.
 */

/** A cut the cooking mode draws life size, by its gesture's id. */
export interface CookCut {
  /** The gesture's sheet (`techniqueSheets`) */
  technique: string;
  /** What it is done to, in the step's words (« le bœuf », « la ciboule ») */
  what: string;
  gauge: Pick<CutGaugeProps, "shape" | "section" | "length" | "thickness" | "angle">;
}

/**
 * What the cooking mode adds to a step: its timer (a structured duration, never read out of the
 * text), what it uses (pantry refs of the recipe as written — the reader's alternatives take
 * their place), the journal's tip when it belongs to that step, and the cuts it asks for.
 */
export interface CookStep {
  timer?: { seconds: number; label: string };
  /** Pantry refs — or `group:ref` when the ref sits in two groups (the garlic of the rolls, of the sauce) */
  uses: string[];
  tip?: string;
  cuts?: CookCut[];
}

/**
 * A step of the page. Its `body` cites what has a page as « [[ref|texte]] » and the words that
 * only hold while an optional is kept as « {{ref|texte}} »: removed, the clause goes. `needs`
 * lists the refs without which the step itself goes (the hot sauce's step, without the sauce).
 */
export interface PageStep {
  /** English key, unique within the recipe — what a declination patches */
  id: string;
  title: string;
  body: string;
  needs?: string[];
  cook: CookStep;
}

/** A utensil, a gesture: gone when what it serves is removed. */
export interface PageEquipment extends EquipmentItem {
  needs?: string[];
}
export interface PageTechnique {
  id: string;
  needs?: string[];
}

export interface RecipePage extends Declinable {
  /** The recipe's id — its card (`recipes`) gives the title, the place, the stamp */
  id: string;
  /** What sets it apart in its family, a few words — « au bœuf », « en rouleaux » */
  short: string;
  /** A mother's family, as its pages name it: « La famille du phở » */
  family?: { name: string; lang?: string };
  /** The line under the title */
  lead: string;
  /** Handwritten under the lead: how hard it is, said as the journal says it */
  difficulty: string;
  /** Where it was eaten: the waypoint's pin and its note */
  place: { label: string; lat: number; lon: number; note: string };
  story: { text: string; place: string };
  photo: { caption: string; imageNote: string };
  /** The old postcard of the place — none where the journal brought none back */
  postcard: { image: string; alt: string; caption: string; printed: string } | null;
  baseServings: number;
  ingredients: IngredientGroup[];
  steps: PageStep[];
  /** The journal's tip: on the page, and on its step in the cooking mode */
  tip: string;
  equipment: PageEquipment[];
  techniques: PageTechnique[];
  /** The ingredient lines whose `prep` is a cut: the mise en place shows its gauge */
  prepCuts: Record<string, CookCut>;
  /** A declination: what changes from its mother, written by hand — never computed */
  changes?: string[];
}

/* ===== Phở bò — the mother ================================================== */

/** The two slices of the phở, as a gauge draws them: a plate of the slice's face and thickness. */
const cuts = {
  beef: {
    technique: "slice-against-grain",
    what: "le bœuf",
    gauge: { shape: "plate", section: 40, thickness: [1, 2] },
  },
  scallion: {
    technique: "slice-thin",
    what: "la ciboule",
    gauge: { shape: "plate", section: 10, thickness: [2, 3] },
  },
} satisfies Record<string, CookCut>;

const phoTip = "Ajoute l'anis étoilé en fin de cuisson, jamais avant — il devient amer.";

const soyForFish = (rewrites?: Record<string, string>): IngredientAlternative => ({
  ref: "soy-sauce",
  sense: "diet",
  label: "Sans poisson",
  diet: "no-fish",
  comment: "plus sucrée, sale un peu plus",
  rewrites,
});

const phoBo: RecipePage = {
  id: "pho-bo",
  short: "au bœuf",
  family: { name: "phở", lang: "vi" },
  lead: "La soupe qui réveille Hanoï — bouillon clair mijoté toute la nuit, bœuf saisi par le bouillon brûlant.",
  difficulty: "difficulté : ça se mérite, mais ça se fait !",
  place: {
    label: "Hanoï",
    lat: 21.03,
    lon: 105.85,
    note: "rue Bát Đàn, le bouillon fume depuis 4 h du matin",
  },
  story: {
    text: "J'ai goûté ce phở un matin de brume, rue Bát Đàn. La patronne servait depuis 4 h du matin, le bouillon fumait plus que le trottoir — et personne ne parlait : on écoutait la soupe. Sa version se transmet de mère en fille depuis trois générations.",
    place: "Hà Nội, mars 2026",
  },
  photo: {
    caption: "premier bol, avant même d'avoir posé le sac",
    imageNote: "bol de phở, baguettes, herbes",
  },
  postcard: {
    image: hoanKiem,
    alt: "La tour de la Tortue au milieu du lac Hoàn Kiếm, dans la brume du matin",
    caption: "la brume de mon premier matin",
    printed: "HÀ NỘI — Le lac Hoàn Kiếm",
  },
  baseServings: 4,
  ingredients: [
    {
      id: "broth",
      title: "Pour le bouillon",
      note: "À lancer la veille — il ne doit jamais bouillir, seulement frémir.",
      items: [
        { ref: "marrow-bone", qty: 1500, unit: "g" },
        { ref: "beef-short-rib", qty: 800, unit: "g" },
        { ref: "water", qty: 2000, unit: "ml" },
        { ref: "onion", qty: 2, prep: "à griller à sec" },
        { ref: "ginger", qty: 60, unit: "g", prep: "coupé en deux" },
        { ref: "star-anise", qty: 3 },
        { ref: "cinnamon-stick", qty: 1 },
        {
          ref: "black-cardamom",
          qty: 1,
          prep: "écrasée",
          comment: "le fumé du bouillon de Hanoï",
          alternatives: [
            {
              ref: "green-cardamom",
              qty: 3,
              prep: "écrasées",
              sense: "fallback",
              comment: "le fumé en moins, plus floral",
              rewrites: { "la cardamome noire": "la cardamome verte" },
            },
          ],
        },
        {
          ref: "fish-sauce",
          qty: 3,
          unit: "tbsp",
          comment: "le sel profond du bouillon",
          alternatives: [soyForFish({ "au nuoc-mâm": "à la sauce soja claire" })],
        },
      ],
    },
    {
      id: "bowls",
      title: "Pour les bols",
      items: [
        { ref: "banh-pho-noodles", qty: 400, unit: "g" },
        { ref: "beef-shank", qty: 300, unit: "g", prep: "à trancher fin" },
        { ref: "egg", qty: 1.33, prep: "pour le bò tái" },
        { ref: "scallion", qty: 4, prep: "émincées" },
      ],
    },
    {
      id: "garnishes",
      title: "Pour le service",
      note: "Tout arrive cru sur la table, chacun compose son bol.",
      items: [
        { ref: "cilantro", qty: 0.5, unit: "bunch" },
        {
          ref: "thai-basil",
          qty: 0.5,
          unit: "bunch",
          comment: "anisé, le parfum du Nord",
          alternatives: [
            { ref: "mint", qty: 0.5, unit: "bunch", comment: "plus fraîche, moins anisée" },
          ],
        },
        { ref: "culantro", qty: 0.5, unit: "bunch", optional: true },
        { ref: "bean-sprouts", qty: 150, unit: "g" },
        { ref: "lime", qty: 2, prep: "en quartiers" },
        { ref: "garlic-vinegar", qty: 2, unit: "tbsp", optional: true },
        {
          ref: "birds-eye-chili",
          qty: 2,
          optional: true,
          comment: "le piquant de Hanoï",
          alternatives: [
            {
              ref: "chili",
              name: "piment rouge long",
              qty: 1,
              prep: "épépiné",
              sense: "taste",
              label: "Plus doux",
              comment: "juste une chaleur",
            },
            {
              ref: "cayenne-pepper",
              qty: 0.5,
              unit: "tsp",
              sense: "taste",
              label: "Plus fort",
              comment: "une chaleur qui dure",
            },
          ],
        },
      ],
    },
    {
      id: "hot-sauce",
      title: "Pour la sauce piquante",
      note: "Les puristes de Hanoï s'en passent — c'est une habitude du Sud.",
      optional: true,
      items: [
        { ref: "hoisin-sauce", qty: 2, unit: "tbsp" },
        { ref: "sriracha", qty: 1, unit: "tbsp" },
      ],
    },
  ],
  steps: [
    {
      id: "broth",
      title: "Le bouillon",
      body: "Fais [[dry-toast|griller à sec]] oignons et gingembre coupés en deux, jusqu'à ce qu'ils noircissent légèrement. Ajoute-les à l'eau avec les os, [[star-anise|l'anis étoilé]], [[cinnamon-stick|la cannelle]] et [[black-cardamom|la cardamome noire]]. Trois heures de [[simmer|frémissement]], pas une ébullition.",
      cook: {
        timer: { seconds: 3 * 3600, label: "3 h" },
        uses: [
          "marrow-bone",
          "beef-short-rib",
          "water",
          "onion",
          "ginger",
          "star-anise",
          "cinnamon-stick",
          "black-cardamom",
        ],
        tip: phoTip,
      },
    },
    {
      id: "skim",
      title: "L'écume",
      body: "[[skim|Écume]] régulièrement : un bouillon de phở se juge à sa clarté. Sale [[fish-sauce|au nuoc-mâm]] en fin de cuisson seulement.",
      cook: { uses: ["fish-sauce"] },
    },
    {
      id: "noodles",
      title: "Les nouilles",
      body: "Trente secondes dans l'eau bouillante pour [[blanch|blanchir]] les bánh phở, pas plus, une portion à la fois dans le [[noodle-basket|vợt trụng]]. Égoutte et répartis dans les bols chauds.",
      cook: { timer: { seconds: 30, label: "30 s" }, uses: ["banh-pho-noodles"] },
    },
    {
      id: "assembly",
      title: "Le dressage",
      body: "Tranches de bœuf cru [[slice-against-grain|taillées contre le fil]], posées sur les nouilles — le bouillon brûlant les saisit. [[scallion|Ciboule]] [[slice-thin|émincée]], [[cilantro|coriandre]], citron vert{{garlic-vinegar|, un filet de [[garlic-vinegar|dấm tỏi]] si tu en as}}, et sers sans attendre.",
      cook: {
        uses: [
          "beef-shank",
          "egg",
          "scallion",
          "cilantro",
          "thai-basil",
          "culantro",
          "bean-sprouts",
          "lime",
          "garlic-vinegar",
          "birds-eye-chili",
        ],
        cuts: [cuts.beef, cuts.scallion],
      },
    },
    {
      id: "hot-sauce",
      title: "La sauce piquante",
      body: "Mélange la sauce hoisin et la sriracha, une coupelle par convive : chacun y trempe sa viande.",
      needs: ["hoisin-sauce"],
      cook: { uses: ["hoisin-sauce", "sriracha"] },
    },
  ],
  tip: phoTip,
  equipment: [
    {
      name: "Grande marmite, 8 l environ",
      fallback:
        "Si tu n'en as pas, prends ta plus grande cocotte et rajoute de l'eau chaude en cours de cuisson.",
    },
    {
      name: "Poêle en fonte, pour griller oignons et gingembre",
      fallback:
        "Si tu n'en as pas, passe-les directement sur la flamme du gaz, ou sous le gril du four.",
    },
    {
      name: "Passoire fine",
      fallback: "Si tu n'en as pas, tapisse une passoire ordinaire d'un linge propre.",
    },
    {
      ref: "noodle-basket",
      name: "Vợt trụng, le panier à nouilles",
      fallback: "Si tu n'en as pas, une petite passoire à manche fait l'affaire.",
    },
    {
      name: "Coupelles, une par convive",
      fallback: "Si tu n'en as pas, une soucoupe fait l'affaire.",
      needs: ["hoisin-sauce"],
    },
  ],
  techniques: [
    { id: "dry-toast" },
    { id: "simmer" },
    { id: "skim" },
    { id: "blanch" },
    { id: "slice-against-grain", needs: ["beef-shank"] },
    { id: "slice-thin", needs: ["scallion"] },
  ],
  prepCuts: { "beef-shank": cuts.beef, scallion: cuts.scallion },
};

/* ===== Phở gà — near: the same bowl, another broth ========================== */

const phoGa: Declination<RecipePage> = {
  id: "pho-ga",
  short: "au poulet",
  lead: "Le phở des matins sans bœuf — un poulet fermier, un bouillon clair où le gingembre parle plus fort.",
  difficulty: "difficulté : plus court que le bò, et pas moins bon",
  place: {
    label: "Hanoï",
    lat: 21.0306,
    lon: 105.8484,
    note: "rue Lý Quốc Sư, la marmite sent le gingembre",
  },
  story: {
    text: "Rue Lý Quốc Sư, la même aube que rue Bát Đàn, une autre marmite : celle-là sent le gingembre. On y vient les jours où le bœuf a manqué au marché, on y revient pour les feuilles de combava ciselées qui tombent sur le bol au dernier moment.",
    place: "Hà Nội, mars 2026",
  },
  photo: {
    caption: "deux rues plus loin, le phở gà",
    imageNote: "bol de phở gà, feuilles de combava",
  },
  ingredients: [
    {
      patch: "broth",
      set: {
        note: "Une heure et demie de frémissement suffit — le poulet tient moins longtemps que le bœuf.",
        lines: [
          {
            replace: "marrow-bone",
            with: {
              ref: "chicken",
              name: "poulet fermier",
              qty: 1,
              whole: true,
              prep: "entier, poché puis effiloché",
            },
          },
          { replace: "beef-short-rib", with: { ref: "chicken-carcass", qty: 2, whole: true } },
          { patch: "ginger", set: { qty: 100 } },
          { remove: "black-cardamom" },
        ],
      },
    },
    { patch: "bowls", set: { lines: [{ remove: "beef-shank" }, { remove: "egg" }] } },
    {
      patch: "garnishes",
      set: {
        lines: [
          {
            add: { ref: "makrut-lime-leaf", qty: 6, prep: "ciselées très fin" },
            after: "lime",
          },
        ],
      },
    },
  ],
  steps: [
    {
      patch: "broth",
      set: {
        body: "Fais [[dry-toast|griller à sec]] oignons et gingembre coupés en deux. Mets le poulet entier et les carcasses dans l'eau froide, ajoute-les avec [[star-anise|l'anis étoilé]] et [[cinnamon-stick|la cannelle]]. Une heure et demie de [[simmer|frémissement]] : le poulet doit rester entier.",
        cook: {
          timer: { seconds: 90 * 60, label: "1 h 30" },
          uses: [
            "chicken",
            "chicken-carcass",
            "water",
            "onion",
            "ginger",
            "star-anise",
            "cinnamon-stick",
          ],
          tip: "Ne laisse jamais bouillir le poulet : à gros bouillons, sa chair se défait et le bouillon se trouble.",
        },
      },
    },
    {
      add: {
        id: "chicken",
        title: "Le poulet",
        body: "Sors le poulet, laisse-le tiédir, puis effiloche la chair à la main. La peau et les os retournent dans la marmite : ils n'ont pas fini leur travail.",
        cook: { uses: ["chicken"] },
      },
      after: "skim",
    },
    {
      patch: "assembly",
      set: {
        body: "Le poulet effiloché sur les nouilles, la [[scallion|ciboule]] [[slice-thin|émincée]], la [[cilantro|coriandre]], les feuilles de combava, le citron vert{{garlic-vinegar|, un filet de [[garlic-vinegar|dấm tỏi]] si tu en as}}, et sers sans attendre.",
        cook: {
          uses: [
            "scallion",
            "cilantro",
            "thai-basil",
            "culantro",
            "bean-sprouts",
            "lime",
            "makrut-lime-leaf",
            "garlic-vinegar",
            "birds-eye-chili",
          ],
          cuts: [cuts.scallion],
        },
      },
    },
  ],
  tip: "Ne laisse jamais bouillir le poulet : à gros bouillons, sa chair se défait et le bouillon se trouble.",
  techniques: [
    { id: "dry-toast" },
    { id: "simmer" },
    { id: "skim" },
    { id: "blanch" },
    { id: "slice-thin", needs: ["scallion"] },
  ],
  prepCuts: { scallion: cuts.scallion },
  changes: [
    "Un poulet fermier au lieu des os à moelle et du gîte de bœuf",
    "Une heure et demie de bouillon au lieu de trois",
    "Plus de gingembre, pas de cardamome noire",
    "Des feuilles de combava ciselées au service",
  ],
};

/* ===== Phở chay — far: another broth, another town, another story =========== */

const phoChay: Declination<RecipePage> = {
  id: "pho-chay",
  short: "végétarien",
  lead: "Le phở des pagodes : un bouillon de champignons et de radis blanc, du tofu doré, et pas une goutte de nuoc-mâm.",
  difficulty: "difficulté : tranquille, comme la cour d'une pagode",
  place: {
    label: "Huế",
    lat: 16.4537,
    lon: 107.5629,
    note: "pagode Từ Hiếu, le bouillon des moines",
  },
  story: {
    text: "À la pagode Từ Hiếu, on m'a servi un phở sans une once de viande, et j'ai cherché le bœuf pendant trois cuillerées avant de comprendre que le champignon faisait tout le travail. La nonne qui tenait la marmite m'a donné son secret en riant : une pomme, coupée en deux, qui sucre le bouillon sans qu'on la devine.",
    place: "Huế, avril 2026",
  },
  photo: {
    caption: "chez les moines, la soupe se mange en silence",
    imageNote: "bol de phở chay, tofu doré",
  },
  postcard: null,
  ingredients: [
    {
      replace: "broth",
      with: {
        id: "broth",
        title: "Pour le bouillon",
        note: "Une heure suffit : au-delà, le radis rend le bouillon amer.",
        items: [
          { ref: "daikon", qty: 500, unit: "g", prep: "en gros tronçons" },
          { ref: "carrot", qty: 2 },
          { ref: "shiitake", qty: 8, prep: "séchés, réhydratés" },
          { ref: "apple", qty: 1, prep: "coupée en deux" },
          { ref: "water", qty: 2500, unit: "ml" },
          { ref: "onion", qty: 2, prep: "à griller à sec" },
          { ref: "ginger", qty: 60, unit: "g", prep: "coupé en deux" },
          { ref: "star-anise", qty: 3 },
          { ref: "cinnamon-stick", qty: 1 },
          { ref: "soy-sauce", qty: 4, unit: "tbsp", comment: "le sel du bouillon" },
        ],
      },
    },
    {
      patch: "bowls",
      set: {
        lines: [
          {
            replace: "beef-shank",
            with: {
              ref: "tofu",
              qty: 300,
              unit: "g",
              note: "ferme",
              prep: "en tranches, doré à la poêle",
            },
          },
          { remove: "egg" },
        ],
      },
    },
  ],
  steps: [
    {
      replace: "broth",
      with: {
        id: "broth",
        title: "Le bouillon",
        body: "Fais [[dry-toast|griller à sec]] oignons et gingembre. Mets-les dans l'eau froide avec le radis, les carottes, les shiitakés et leur eau de trempage, la pomme, [[star-anise|l'anis étoilé]] et [[cinnamon-stick|la cannelle]]. Une heure de [[simmer|frémissement]], pas plus.",
        cook: {
          timer: { seconds: 3600, label: "1 h" },
          uses: [
            "daikon",
            "carrot",
            "shiitake",
            "apple",
            "water",
            "onion",
            "ginger",
            "star-anise",
            "cinnamon-stick",
          ],
          tip: "Le bouillon de légumes ne gagne rien à cuire plus d'une heure : passé ce temps, le radis le rend amer.",
        },
      },
    },
    {
      patch: "skim",
      set: {
        body: "[[skim|Écume]] les premières minutes, puis filtre. Sale à la sauce soja en fin de cuisson, goûte, resale s'il le faut.",
        cook: { uses: ["soy-sauce"] },
      },
    },
    {
      add: {
        id: "tofu",
        title: "Le tofu",
        body: "Éponge le tofu, coupe-le en tranches d'un demi-centimètre et dore-le à la poêle, deux minutes par face, dans un filet d'huile.",
        cook: { uses: ["tofu"] },
      },
      after: "skim",
    },
    {
      patch: "assembly",
      set: {
        body: "Le tofu doré sur les nouilles, la [[scallion|ciboule]] [[slice-thin|émincée]], la [[cilantro|coriandre]], le citron vert{{garlic-vinegar|, un filet de [[garlic-vinegar|dấm tỏi]] si tu en as}}, et le bouillon brûlant par-dessus.",
        cook: {
          uses: [
            "scallion",
            "cilantro",
            "thai-basil",
            "culantro",
            "bean-sprouts",
            "lime",
            "garlic-vinegar",
            "birds-eye-chili",
          ],
          cuts: [cuts.scallion],
        },
      },
    },
  ],
  tip: "Le bouillon de légumes ne gagne rien à cuire plus d'une heure : passé ce temps, le radis le rend amer.",
  techniques: [
    { id: "dry-toast" },
    { id: "simmer" },
    { id: "skim" },
    { id: "blanch" },
    { id: "slice-thin", needs: ["scallion"] },
  ],
  prepCuts: { scallion: cuts.scallion },
  changes: [
    "Un bouillon de shiitakés, de radis blanc et de pomme au lieu des os",
    "Du tofu doré au lieu du bœuf",
    "La sauce soja au lieu du nuoc-mâm",
    "Un autre lieu : une pagode de Huế",
  ],
};

/* ===== Phở cuốn — very far: no broth at all, the same noodle ================ */

const phoCuon: Declination<RecipePage> = {
  id: "pho-cuon",
  short: "en rouleaux",
  lead: "Le phở qui a perdu son bouillon : la nouille en grande feuille, roulée sur du bœuf sauté à l'ail, trempée dans une sauce aigre-douce.",
  difficulty: "difficulté : se roule à table, en bavardant",
  place: {
    label: "Ngũ Xã",
    lat: 21.0453,
    lon: 105.838,
    note: "île de Ngũ Xã, sur le lac Trúc Bạch",
  },
  story: {
    text: "Sur l'île de Ngũ Xã, les cuisinières ont un jour manqué de bouillon et roulé la nouille autour du bœuf. On le raconte comme ça, en tout cas. Ce soir-là, au bord du lac Trúc Bạch, on en a roulé une quarantaine à quatre, et personne n'a regretté la soupe.",
    place: "Hà Nội, mars 2026",
  },
  photo: { caption: "les rouleaux de Ngũ Xã", imageNote: "rouleaux de phở cuốn, sauce à tremper" },
  ingredients: [
    {
      id: "rolls",
      title: "Pour les rouleaux",
      items: [
        { ref: "rice-noodle-sheet", qty: 500, unit: "g", note: "fraîches" },
        { ref: "beef", qty: 400, unit: "g", prep: "en fines lanières" },
        { ref: "garlic", qty: 4, unit: "clove", prep: "haché" },
        {
          ref: "fish-sauce",
          qty: 1,
          unit: "tbsp",
          comment: "pour mariner le bœuf",
          alternatives: [soyForFish({ "le nuoc-mâm": "la sauce soja" })],
        },
        { ref: "neutral-oil", qty: 2, unit: "tbsp" },
        { ref: "lettuce", qty: 1, whole: true, prep: "en feuilles" },
        {
          ref: "mint",
          qty: 0.5,
          unit: "bunch",
          alternatives: [{ ref: "thai-basil", qty: 0.5, unit: "bunch", comment: "plus anisé" }],
        },
        { ref: "cilantro", qty: 0.5, unit: "bunch" },
      ],
    },
    {
      id: "dipping-sauce",
      title: "Pour la sauce à tremper",
      note: "Elle se fait en premier : le sucre a besoin de temps pour fondre.",
      items: [
        {
          ref: "fish-sauce",
          qty: 3,
          unit: "tbsp",
          comment: "la base de la sauce",
          alternatives: [soyForFish({ "le nuoc-mâm": "la sauce soja" })],
        },
        { ref: "lime", qty: 1, prep: "pressé" },
        { ref: "caster-sugar", qty: 2, unit: "tbsp" },
        { ref: "garlic", qty: 1, unit: "clove", prep: "pilé" },
        { ref: "water", qty: 6, unit: "tbsp" },
        {
          ref: "birds-eye-chili",
          qty: 1,
          optional: true,
          prep: "émincé",
          alternatives: [
            {
              ref: "birds-eye-chili",
              qty: 3,
              sense: "taste",
              label: "Plus fort",
              comment: "à pleurer",
            },
          ],
        },
      ],
    },
  ],
  steps: [
    {
      id: "sauce",
      title: "La sauce",
      body: "Fais fondre le sucre dans l'eau tiède, ajoute [[dipping-sauce:fish-sauce|le nuoc-mâm]], le jus de citron vert, l'ail pilé{{birds-eye-chili| et le piment}}. Goûte : ni trop salée, ni trop sucrée.",
      cook: {
        uses: [
          "caster-sugar",
          "water",
          "lime",
          "dipping-sauce:garlic",
          "dipping-sauce:fish-sauce",
          "birds-eye-chili",
        ],
      },
    },
    {
      id: "beef",
      title: "Le bœuf",
      body: "Mélange le bœuf avec l'ail haché et [[rolls:fish-sauce|le nuoc-mâm]], laisse mariner dix minutes, puis saisis-le à feu vif dans l'huile, deux minutes à peine : il doit rester rosé.",
      cook: {
        timer: { seconds: 600, label: "10 min" },
        uses: ["beef", "rolls:garlic", "rolls:fish-sauce", "neutral-oil"],
      },
    },
    {
      id: "roll",
      title: "Les rouleaux",
      body: "Déplie une feuille de nouille, pose une feuille de laitue, quelques brins d'herbes et une cuillerée de bœuf, puis roule serré, sans replier les côtés.",
      cook: { uses: ["rice-noodle-sheet", "lettuce", "mint", "cilantro"] },
    },
    {
      id: "serve",
      title: "À table",
      body: "Dresse les rouleaux côte à côte, la sauce dans des coupelles : chacun y trempe le sien, et on recommence.",
      cook: { uses: [] },
    },
  ],
  tip: "Les feuilles se déchirent froides : passe-les dix secondes à la vapeur avant de rouler.",
  equipment: [
    { name: "Poêle ou wok", fallback: "Si tu n'en as pas, la plus grande poêle de la cuisine." },
    {
      name: "Coupelles, une par convive",
      fallback: "Si tu n'en as pas, une soucoupe fait l'affaire.",
    },
  ],
  techniques: [],
  prepCuts: {},
  changes: [
    "Pas de bouillon : la nouille reste en feuille, roulée",
    "Du bœuf sauté à l'ail au lieu du bœuf cru",
    "Une sauce à tremper au nuoc-mâm",
    "Un autre lieu : l'île de Ngũ Xã, sur le lac Trúc Bạch",
  ],
};

const DECLINATIONS: Record<string, Declination<RecipePage>> = {
  "pho-ga": phoGa,
  "pho-chay": phoChay,
  "pho-cuon": phoCuon,
};

const MOTHERS: Record<string, RecipePage> = { "pho-bo": phoBo };

/** The recipes that have a page of their own. */
export function hasPage(id: string): boolean {
  return id in MOTHERS || id in DECLINATIONS;
}

/** The page of a recipe, read whole — a declination over its mother. */
export function recipePage(id: string): RecipePage {
  if (MOTHERS[id]) return MOTHERS[id];
  const card = recipes.find((r) => r.id === id);
  const decl = DECLINATIONS[id];
  if (!decl || !card?.mother) throw new Error(`recipePage: no page for « ${id} »`);
  return declineRecipe(MOTHERS[card.mother], decl);
}

/** A recipe's family: its mother first, then her declinations, in the cards' order. */
export function familyOf(id: string): DemoRecipe[] {
  const card = recipes.find((r) => r.id === id);
  const motherId = card?.mother ?? id;
  return recipes.filter((r) => r.id === motherId || r.mother === motherId);
}

/* ===== The reader's choice, followed into the page ========================== */

/** « [[ref|texte]] » and « {{ref|texte}} » — the two marks a step's text can carry. */
const CITE = /\[\[([a-z0-9:-]+)\|([^\]]+)\]\]/g;
const CLAUSE = /\{\{([a-z0-9-]+)\|((?:[^{}])+?)\}\}/g;

/**
 * A step's text as the reader's choice has it: a clause on a removed optional goes, a mark on a
 * replaced ingredient cites the alternative — in its own words when it gives them (`rewrites`),
 * by its catalog name otherwise. The marks stay marks: `linked`/`plain` read them after.
 */
export function adaptText(
  text: string,
  swaps: Record<string, IngredientAlternative | null>,
): string {
  return text
    .replace(CLAUSE, (_whole, ref: string, words: string) => (swaps[ref] === null ? "" : words))
    .replace(CITE, (_whole, key: string, words: string) => {
      // « group:ref » cites one line of a ref that sits in two groups; the page reads the ref.
      const ref = key.includes(":") ? key.slice(key.indexOf(":") + 1) : key;
      const alt = swaps[key];
      if (!alt) return `[[${ref}|${words}]]`;
      const said = alt.rewrites?.[words] ?? alt.name ?? pantry[alt.ref]?.name ?? alt.ref;
      return `[[${alt.ref}|${said}]]`;
    });
}

/** Everything the page shows that follows the reader's choice. */
export interface AdaptedRecipe {
  choice: IngredientChoice;
  /** The lines kept, named, alternatives substituted — for the basket and the cooking mode */
  picked: Array<Ingredient & { name: string }>;
  swaps: Record<string, IngredientAlternative | null>;
  /** The steps that still hold, their texts adapted, what they use followed to the alternatives */
  steps: PageStep[];
  equipment: PageEquipment[];
  techniques: PageTechnique[];
  /** The diets (among those offered) the reader's selection meets and the recipe as written doesn't */
  newlyMet: string[];
}

/** The diets a page may say the reader's selection now meets. */
export const SHOWN_DIETS = ["no-fish", "vegetarian", "vegan", "no-pork", "no-gluten"] as const;

export function adaptRecipe(page: RecipePage, choice: IngredientChoice): AdaptedRecipe {
  const swaps = choiceSwaps(page.ingredients, choice);
  const kept = (needs?: string[]) => !needs?.some((ref) => swaps[ref] === null);
  // What a step uses, followed to the alternatives — « group:ref » keeps its group.
  const follow = (key: string) => {
    const s = swaps[key];
    if (s === null) return [];
    if (!s) return [key];
    return [key.includes(":") ? `${key.slice(0, key.indexOf(":"))}:${s.ref}` : s.ref];
  };
  const picked = selectIngredients(page.ingredients, choice, pantry);
  const asWritten = selectIngredients(page.ingredients, defaultChoice(page.ingredients), pantry);
  const before = new Set(dietsMet(asWritten, SHOWN_DIETS, pantry));
  return {
    choice,
    picked,
    swaps,
    steps: page.steps
      .filter((st) => kept(st.needs))
      .map((st) => ({
        ...st,
        body: adaptText(st.body, swaps),
        cook: { ...st.cook, uses: st.cook.uses.flatMap(follow) },
      })),
    equipment: page.equipment.filter((e) => kept(e.needs)),
    techniques: page.techniques.filter((t) => kept(t.needs)),
    newlyMet: dietsMet(picked, SHOWN_DIETS, pantry).filter((d) => !before.has(d)),
  };
}

/**
 * The choice a page opens with: the one the reader left on it, or else the recipe as written
 * adapted to the diets of their profile. `adapted` lists what the diets changed, `conflicts`
 * what they couldn't.
 */
export function openingChoice(
  page: RecipePage,
  diets: readonly string[],
  stored?: IngredientChoice,
): { choice: IngredientChoice; conflicts: DietConflict[] } {
  const base = stored ?? defaultChoice(page.ingredients);
  const adapted = dietChoice(page.ingredients, diets, pantry, base);
  return stored ? { choice: stored, conflicts: adapted.conflicts } : adapted;
}
