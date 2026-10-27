import type {
  CutGaugeProps,
  MapArea,
  PartnerOffer,
  RangeMapFrame,
  TagInk,
  Unit,
} from "@atlas-gourmand/ui";
import culantroPlate from "../assets/drawings/culantro.jpg";
import thaiBasilPlate from "../assets/drawings/thai-basil.jpg";
import cilantroPlate from "../assets/drawings/cilantro.jpg";
import scallionPlate from "../assets/drawings/scallion.jpg";
import starAnisePlate from "../assets/drawings/star-anise.jpg";
import cinnamonStickPlate from "../assets/drawings/cinnamon-stick.jpg";
import fishSaucePlate from "../assets/drawings/fish-sauce.jpg";
import stickyRiceSteamerSketch from "../assets/sketches/sticky-rice-steamer.jpg";
import molcajeteSketch from "../assets/sketches/molcajete.jpg";
import tagineSketch from "../assets/sketches/tagine.jpg";
import krokSketch from "../assets/sketches/krok.jpg";
import couscoussierSketch from "../assets/sketches/couscoussier.jpg";
import noodleBasketSketch from "../assets/sketches/noodle-basket.jpg";

/*
 * The encyclopedia — « L'encyclopédie »: the journal's sheets on the foodstuffs and the
 * utensils its recipes call for.
 *
 * An ingredient sheet IS a pantry entry, seen up close: it is keyed by the
 * same `ref`, so the recipe line, the basket line and the sheet all speak of
 * the same foodstuff. The encyclopedic content lives here, beside the pantry,
 * never on `Foodstuff` (packages/ui): the design system carries the types a
 * recipe needs, not an encyclopedia.
 */

/** A name the thing goes by somewhere — in its own language and spelling. */
export interface EncyclopediaName {
  name: string;
  /** BCP 47 language of the name (« vi », « th », « es ») */
  lang?: string;
  /** Where it is said, as the journal writes it (« Việt Nam ») */
  where?: string;
  /** What it means, in French, between guillemets (« la coriandre des étrangers ») */
  gloss?: string;
}

/** The explorer's handwritten aside — first person, the only place it speaks as « je ». */
export interface EncyclopediaNote {
  title: string;
  text: string;
  signature?: string;
}

/** A recipe of the journal that calls for the thing, and the role it plays there. */
export interface EncyclopediaMention {
  /** Recipe id (`recipes`, data.ts) */
  id: string;
  /** One line — what the thing does in that recipe */
  role: string;
}

/** What a partner sells — the shop by id, the rest as `AddressBook` shows it. */
export interface EncyclopediaOffer {
  /** Partner id (`partners`) */
  partner: string;
  product: string;
  details?: string;
  note?: string;
  kind: OfferKind;
  /** Price in euros */
  price: number;
}

export type OfferKind =
  | "fresh"
  | "frozen"
  | "dried"
  | "seeds"
  | "plant"
  | "bottle"
  | "whole"
  | "ground"
  | "kit"
  | "single"
  | "serving"
  | "stone"
  | "clay";

/** How each kind of offer is labeled in the address book. */
export const OFFER_KINDS: Record<OfferKind, { label: string; ink: TagInk }> = {
  fresh: { label: "Frais", ink: "green" },
  frozen: { label: "Surgelé", ink: "blue" },
  dried: { label: "Séché", ink: "sepia" },
  seeds: { label: "À semer", ink: "rust" },
  plant: { label: "En pot", ink: "green" },
  bottle: { label: "Bouteille", ink: "teal" },
  whole: { label: "Entier", ink: "sepia" },
  ground: { label: "Moulu", ink: "rust" },
  kit: { label: "Kit", ink: "sepia" },
  single: { label: "À l'unité", ink: "neutral" },
  serving: { label: "Service", ink: "teal" },
  stone: { label: "Pierre", ink: "black" },
  clay: { label: "Terre cuite", ink: "rust" },
};

/** A drawing of the thing: an image whose notes are part of the drawing. */
export interface EncyclopediaDrawing {
  /** Image URL (imported through Vite); without it, the striped placeholder */
  src?: string;
  /** Alt text — it carries the drawing's notes, which a screen reader can't read in the image */
  alt: string;
  /** Credit line, for the footer and the readme */
  credit?: string;
}

export type IngredientCategory = "herb" | "spice" | "condiment";

export const INGREDIENT_CATEGORIES: Record<IngredientCategory, string> = {
  herb: "Herbes",
  spice: "Épices",
  condiment: "Condiments",
};

/** One sheet of the encyclopedia's ingredient side. */
export interface IngredientSheet {
  /** Pantry ref — the sheet IS this foodstuff */
  ref: string;
  /** URL slug, per language */
  slugs: { fr: string };
  /** Name in its original language (« Ngò gai ») */
  name: string;
  lang?: string;
  /** The name with its partitive, for « Voir les 3 recettes avec du ngò gai » */
  of: string;
  category: IngredientCategory;
  /** French family name, as an eyebrow (« Apiacées ») — none for what isn't a plant */
  familyLabel?: string;
  lede: string;
  /** What the preview card answers — a few words written for it, never a sentence of the sheet */
  peek: { substitute?: string; where: string };
  /** What it is made of: a plant gets « Botanique », the rest « Origine et fabrication » */
  nature: "plant" | "fermented" | "animal";
  botany?: { species: string; authority: string; family: string; habit: string; part: string };
  making?: string;
  names: EncyclopediaName[];
  areas: MapArea[];
  frame: RangeMapFrame;
  taste: string;
  /** May cite another sheet as « [[ref|texte]] » — the page turns it into a preview (`peeks.tsx`) */
  uses: string;
  /** May cite another sheet as « [[ref|texte]] » */
  substitute?: string;
  season: string;
  choose: string;
  keep: string;
  note: EncyclopediaNote;
  /** The technical sheet under the drawing: the journal's record of where it was bought */
  record: { number: string; place: string; date: string };
  drawing: EncyclopediaDrawing;
  buy: {
    where: string;
    /** Units offered when adding it to the list by hand — `""` counts pieces */
    units: Array<Unit | "">;
    defaultQty: number;
    defaultUnit: Unit | "";
    offers: EncyclopediaOffer[];
  };
  /** Ordered from indispensable to garnish — three at most are shown */
  recipes: EncyclopediaMention[];
}

/** One sheet of the encyclopedia's utensil side. */
export interface UtensilSheet {
  id: string;
  slugs: { fr: string };
  name: string;
  lang?: string;
  /** The name with its article, for « Voir les recettes avec un huad » */
  of: string;
  /** English key of the use (« steam », « mortar »…) and its French label */
  category: string;
  categoryLabel: string;
  /** Eyebrow: where it lives (« Laos, Isan ») */
  region: string;
  lede: string;
  /** What the preview card answers — a few words written for it, never a sentence of the sheet */
  peek: { fallback: string; where: string };
  names: EncyclopediaName[];
  history: string;
  areas: MapArea[];
  frame: RangeMapFrame;
  materials: string;
  /** The gesture, step by step — tutoiement */
  steps: string[];
  care: { before: string; after: string; store: string };
  /** « Si tu n'en as pas » */
  fallback: string;
  note?: EncyclopediaNote;
  /** The bristol inventory card: the journal's record of the object */
  record: {
    number: string;
    provenance: string;
    materials: string;
    acquired: string;
    state: string;
  };
  /** A semi-technical sketch whose handwritten notes are part of the drawing */
  sketch: EncyclopediaDrawing;
  buy: { where: string; offers: EncyclopediaOffer[] };
  recipes: EncyclopediaMention[];
}

/** An item a recipe needs to be cooked — a utensil of the encyclopedia when it has a `ref`. */
export interface EquipmentItem {
  /** Utensil id when the encyclopedia has a sheet on it */
  ref?: string;
  /** French name as the recipe writes it */
  name: string;
  /** « Si tu n'en as pas » — one line */
  fallback?: string;
}

/** The address book's offers for a sheet, ready for `AddressBook`. */
export function offersOf(slug: string, offers: EncyclopediaOffer[]): PartnerOffer[] {
  return offers.map((o, i) => ({
    id: `${o.partner}-${i}`,
    partner: partners[o.partner] ?? o.partner,
    product: o.product,
    details: o.details,
    note: o.note,
    kind: OFFER_KINDS[o.kind],
    price: o.price,
    // Fictional partners: the reserved example domain, never a real shop.
    href: `https://example.com/${o.partner}/${slug}`,
  }));
}

/* ===== The encyclopedia's content =============================================
   Facts checked against sources (botanical references, encyclopedias, the
   trade's own sites); the journal's records — markets, dates, prices paid,
   anecdotes — are the explorer's, and fictional. */

/** The partner shops — fictional, linked to example.com. */
export const partners: Record<string, string> = {
  mekong: "L'Épicerie du Mékong",
  ferrand: "Comptoir Ferrand, épices du monde",
  herbier: "L'Herbier de Ménilmontant",
  tropiques: "Tropiques Château-Rouge",
  ustensiles: "La Batterie vagabonde",
};

export const ingredientSheets: IngredientSheet[] = [
  {
    ref: "culantro",
    slugs: { fr: "ngo-gai" },
    name: "Ngò gai",
    lang: "vi",
    of: "du ngò gai",
    category: "herb",
    familyLabel: "Apiacées",
    lede: "La coriandre longue. Une herbe d'Amérique tropicale, qui a fini sur le plateau d'herbes du phở.",
    peek: {
      substitute: "la coriandre, en doublant la dose",
      where: "épiceries asiatiques et antillaises, au frais",
    },
    nature: "plant",
    botany: {
      species: "Eryngium foetidum",
      authority: "L.",
      family: "Apiaceae",
      habit:
        "Herbe bisannuelle ou vivace, en rosette basse de 20 à 50 cm. Ses feuilles allongées, jusqu'à 30 cm, sont bordées de dents épineuses.",
      part: "Feuilles fraîches, cueillies avant la montée en fleurs.",
    },
    names: [
      { name: "ngò gai", lang: "vi", where: "Việt Nam", gloss: "« la coriandre à épines »" },
      {
        name: "phak chi farang",
        lang: "th",
        where: "Thaïlande",
        gloss: "« la coriandre des Occidentaux »",
      },
      { name: "chadron béni", lang: "gcf", where: "Antilles", gloss: "« le chardon béni »" },
      { name: "recao", lang: "es", where: "Porto Rico" },
      { name: "culantro", lang: "es", where: "Amérique centrale" },
    ],
    areas: [
      {
        id: "origin",
        label: "Origine : Mexique, Amérique centrale, Caraïbes, nord de l'Amérique du Sud",
        ink: "green",
        points: [
          [-106, 24],
          [-98, 26],
          [-90, 21],
          [-82, 23.5],
          [-72, 22],
          [-62, 18],
          [-58, 8],
          [-47, -2],
          [-50, -12],
          [-64, -15],
          [-76, -10],
          [-81, -2],
          [-80, 8],
          [-93, 14],
          [-105, 19],
        ],
      },
      {
        id: "grown",
        label: "Cultivée : Asie du Sud-Est",
        ink: "teal",
        points: [
          [92, 26],
          [97, 28],
          [101, 26],
          [106, 23.5],
          [109, 21],
          [109.5, 15],
          [109, 11],
          [106, 8.5],
          [103, 10.5],
          [100.5, 6.5],
          [98, 8],
          [97.5, 16],
          [94, 18],
          [91, 22],
        ],
      },
    ],
    frame: "world",
    taste:
      "Plus puissante que la coriandre, avec la même note verte et citronnée. Elle tient à la cuisson et au séchage, là où la coriandre s'éteint.",
    uses: "Mixée crue dans les sauces vertes des Caraïbes et dans le recaíto. En Asie du Sud-Est, ciselée sur les soupes et les salades.",
    substitute:
      "[[cilantro|La coriandre]], en doublant la dose et en l'ajoutant au dernier moment.",
    season:
      "Toute l'année en importation. Au jardin, l'été, à mi-ombre : en plein soleil, elle monte vite en fleurs.",
    choose: "Des feuilles d'un vert franc, fermes, sans tige florale au centre de la rosette.",
    keep: "Roulée dans un papier humide, une semaine au réfrigérateur. Elle se congèle et se sèche bien.",
    note: {
      title: "Au marché",
      text: "Au marché Bến Thành, la marchande m'a tendu une feuille à froisser avant de me laisser payer. L'odeur est restée sur mes doigts jusqu'au soir. Si tu en trouves, froisse-la aussi : c'est la coriandre, en plus fort.",
      signature: "Hồ Chí Minh-Ville, mars 2025",
    },
    record: { number: "027", place: "marché Bến Thành, Hồ Chí Minh-Ville", date: "14 mars 2025" },
    drawing: {
      src: culantroPlate,
      alt: "Gravure coloriée du panicaut fétide : rosette de larges feuilles dentées, tige ramifiée portant des capitules rosés entourés de bractées épineuses, racine pivotante ; détails du fruit numérotés 1 et 2, légende « Panicaut fétide », pl. 585.",
      credit:
        "Théodore Descourtilz, Flore pittoresque et médicale des Antilles, pl. 585 (Biodiversity Heritage Library, CC BY 2.0)",
    },
    buy: {
      where:
        "Épiceries asiatiques et antillaises, parfois sous le nom de « coriandre longue » ou de « chadron béni ». En surgelé chez les grossistes asiatiques.",
      units: ["bunch", "leaf", "g"],
      defaultQty: 2,
      defaultUnit: "bunch",
      offers: [
        {
          partner: "mekong",
          product: "Botte fraîche, environ 50 g",
          details: "Livraison en Île-de-France sous 24 h",
          kind: "fresh",
          price: 2.4,
        },
        {
          partner: "tropiques",
          product: "Feuilles hachées surgelées, 200 g",
          details: "Expédition en caisse isotherme",
          note: "parfait pour le recaíto",
          kind: "frozen",
          price: 3.9,
        },
        {
          partner: "herbier",
          product: "Sachet de graines, environ 200 graines",
          details: "Semis au printemps, à mi-ombre",
          kind: "seeds",
          price: 3.2,
        },
      ],
    },
    recipes: [
      {
        id: "recaito",
        role: "L'herbe maîtresse : c'est elle, le recao, qui donne son nom à la pâte.",
      },
      {
        id: "chadon-beni-sauce",
        role: "Mixée crue avec l'ail et le piment, elle fait toute la sauce.",
      },
      { id: "pho-bo", role: "Une herbe parmi d'autres sur le plateau, à la mode du Sud." },
    ],
  },
  {
    ref: "thai-basil",
    slugs: { fr: "hung-que" },
    name: "Húng quế",
    lang: "vi",
    of: "du basilic thaï",
    category: "herb",
    familyLabel: "Lamiacées",
    lede: "Le basilic thaï. Des tiges violettes, des fleurs mauves et un parfum d'anis qui tient tête au bouillon chaud.",
    peek: {
      substitute: "du basilic commun, moins anisé",
      where: "épiceries asiatiques, en botte au frais",
    },
    nature: "plant",
    botany: {
      species: "Ocimum basilicum var. thyrsiflora",
      authority: "(L.) Benth.",
      family: "Lamiaceae",
      habit:
        "Herbe tropicale à tige carrée et violacée, cultivée en annuelle sous nos climats. Petites feuilles étroites et brillantes, fleurs rose-mauve en épis.",
      part: "Feuilles et sommités fraîches.",
    },
    names: [
      { name: "húng quế", lang: "vi", where: "Việt Nam", gloss: "« le basilic-cannelle »" },
      { name: "horapha", lang: "th", where: "Thaïlande" },
      { name: "jiǔcéngtǎ", lang: "zh", where: "Taïwan", gloss: "« la pagode à neuf étages »" },
      { name: "basilic thaï", lang: "fr", where: "France" },
    ],
    areas: [
      {
        id: "origin",
        label: "Origine : Asie du Sud-Est",
        ink: "green",
        points: [
          [97.5, 20],
          [99.5, 22],
          [103, 22.5],
          [106.5, 23],
          [108, 21.5],
          [106.2, 18.5],
          [109, 14],
          [109.2, 11.5],
          [106.5, 8.8],
          [104.5, 10.3],
          [102.5, 12],
          [100.5, 12.8],
          [99.2, 10],
          [98.3, 15],
        ],
      },
    ],
    frame: "fit",
    taste:
      "Anisé, avec une pointe de réglisse et de poivre. Il supporte mieux la chaleur que le basilic méditerranéen.",
    uses: "Cru sur le plateau du phở dans le Sud du Việt Nam. Jeté à la dernière minute dans les currys et les sautés thaïs.",
    substitute: "Du basilic commun, plus doux et moins anisé.",
    season:
      "Toute l'année en importation. En France, il pousse en pot l'été, au soleil et au chaud.",
    choose: "Des feuilles brillantes, sans taches noires, sur des tiges bien violettes.",
    keep: "Jamais au froid : il noircit sous 10 °C. Tiges dans un verre d'eau, à température ambiante, deux ou trois jours.",
    note: {
      title: "À table",
      text: "Dans une échoppe de Hồ Chí Minh-Ville, mon voisin a effeuillé tout le bouquet dans son bol. Je l'ai imité, et le bouillon a pris un goût d'anis. Effeuille-le au-dessus du bol, pas avant : froissé, il noircit vite.",
      signature: "Hồ Chí Minh-Ville, mars 2025",
    },
    record: {
      number: "028",
      place: "échoppe de phở, quận 3, Hồ Chí Minh-Ville",
      date: "15 mars 2025",
    },
    drawing: {
      src: thaiBasilPlate,
      alt: "Lithographie coloriée d'un basilic à épis pourpres : tige feuillue et trois grappes de fleurs rose violacé, croquis de fleurs au crayon à côté ; légende « Ocimum americanum – Ocimum basilicum var. purpurascens », planche 407.",
      credit: "Francisco Manuel Blanco, Flora de Filipinas, pl. 407 (domaine public)",
    },
    buy: {
      where:
        "Épiceries asiatiques, au rayon frais, en botte. Plants et graines en jardinerie au printemps.",
      units: ["bunch", "sprig", "g"],
      defaultQty: 1,
      defaultUnit: "bunch",
      offers: [
        {
          partner: "mekong",
          product: "Botte fraîche, environ 80 g",
          details: "Livraison en Île-de-France sous 24 h",
          kind: "fresh",
          price: 1.9,
        },
        {
          partner: "herbier",
          product: "Plant en pot de 10 cm",
          details: "À rentrer avant les premières fraîcheurs",
          note: "il déteste le froid",
          kind: "plant",
          price: 4.5,
        },
        {
          partner: "herbier",
          product: "Sachet de graines, 0,5 g",
          details: "Semis au chaud à partir d'avril",
          kind: "seeds",
          price: 2.8,
        },
      ],
    },
    recipes: [{ id: "pho-bo", role: "Effeuillé cru dans le bol, à la mode du Sud." }],
  },
  {
    ref: "cilantro",
    slugs: { fr: "ngo-ri" },
    name: "Ngò rí",
    lang: "vi",
    of: "de la coriandre",
    category: "herb",
    familyLabel: "Apiacées",
    lede: "La coriandre. Au Việt Nam, elle tombe hachée sur le bol de phở avec la ciboule, au Nord comme au Sud.",
    peek: { substitute: "le ngò gai, moitié moins", where: "partout, au rayon frais" },
    nature: "plant",
    botany: {
      species: "Coriandrum sativum",
      authority: "L.",
      family: "Apiaceae",
      habit:
        "Herbe annuelle jusqu'à 50 cm. Feuilles larges et lobées à la base, très fines en haut de tige.",
      part: "Feuilles et tiges fraîches. Les racines en Thaïlande, les graines sèches comme épice.",
    },
    names: [
      { name: "ngò rí", lang: "vi", where: "Sud du Việt Nam" },
      { name: "rau mùi", lang: "vi", where: "Nord du Việt Nam" },
      { name: "phak chi", lang: "th", where: "Thaïlande" },
      { name: "culantro", lang: "es", where: "Pérou" },
      { name: "coriandre", lang: "fr", where: "France" },
    ],
    areas: [
      {
        id: "origin",
        label: "Origine : bassin méditerranéen",
        ink: "green",
        points: [
          [-9, 37],
          [-8, 43],
          [3, 44],
          [13, 46],
          [23, 42],
          [30, 42],
          [37, 38],
          [45, 35],
          [44, 30],
          [35, 29],
          [30, 31],
          [20, 32],
          [10, 33],
          [0, 35],
          [-6, 35],
        ],
      },
    ],
    frame: "fit",
    taste:
      "Verte et citronnée. Certains lui trouvent un goût de savon : c'est génétique, affaire d'un récepteur sensible aux aldéhydes.",
    uses: "Toujours crue, ajoutée au dernier moment : la chaleur l'éteint. Au Pérou, où on l'appelle culantro, elle parfume le ceviche.",
    substitute: "Le [[culantro|ngò gai]], plus puissant : divise la dose par deux.",
    season:
      "Toute l'année. Au jardin, au printemps et à l'automne : la chaleur la fait monter en graines.",
    choose: "Une botte d'un vert vif, sans feuilles jaunies ni tiges molles.",
    keep: "Tiges dans un verre d'eau, sous un sac, au réfrigérateur : deux à trois semaines. Séchée ou congelée, elle perd son parfum.",
    note: {
      title: "Au comptoir",
      text: "À Hanoï, la marchande de phở m'a demandé « rau mùi ? » avant même que je m'asseye. Ici, la coriandre ne se discute pas, elle se dose. Si tu n'en veux pas, dis-le à la commande : « không rau mùi ».",
      signature: "Hanoï, février 2025",
    },
    record: { number: "029", place: "chợ Hàng Da, Hanoï", date: "21 février 2025" },
    drawing: {
      src: cilantroPlate,
      alt: "Chromolithographie de la coriandre : tiges aux feuilles finement découpées, ombelles de fleurs roses et de fruits mûrs, plantule aux feuilles larges ; détails numérotés de 1 à 14 (fleurs, pétales, étamines, fruits coupés), légende « Coriandrum sativum L. ».",
      credit: "Köhler's Medizinal-Pflanzen, pl. 145 (domaine public)",
    },
    buy: {
      where:
        "Partout, au rayon frais. Les épiceries asiatiques la vendent en grosses bottes, souvent avec les racines.",
      units: ["bunch", "sprig", "g"],
      defaultQty: 1,
      defaultUnit: "bunch",
      offers: [
        {
          partner: "mekong",
          product: "Grosse botte avec racines, environ 100 g",
          details: "Livraison en Île-de-France sous 24 h",
          kind: "fresh",
          price: 1.5,
        },
        {
          partner: "herbier",
          product: "Sachet de graines, 5 g",
          details: "Semis échelonnés d'avril à septembre",
          kind: "seeds",
          price: 2.5,
        },
        {
          partner: "ferrand",
          product: "Graines de coriandre entières, 50 g",
          details: "Expédition sous 48 h",
          note: "pour le bouillon, c'est une autre épice",
          kind: "whole",
          price: 2.9,
        },
      ],
    },
    recipes: [
      { id: "ceviche", role: "Ciselée sur le poisson juste avant de servir." },
      { id: "larb-kai", role: "Avec la menthe et la ciboule, l'une des herbes de la salade." },
      { id: "pho-bo", role: "Hachée sur le bol avec la ciboule, au dernier moment." },
    ],
  },
  {
    ref: "scallion",
    slugs: { fr: "hanh-la" },
    name: "Hành lá",
    lang: "vi",
    of: "de la ciboule",
    category: "herb",
    familyLabel: "Amaryllidacées",
    lede: "La ciboule. Pas de bulbe, des feuilles creuses, et une poignée émincée sur presque tous les bols du Việt Nam.",
    peek: {
      substitute: "la cébette, ou le vert d'un oignon nouveau",
      where: "partout, au rayon frais",
    },
    nature: "plant",
    botany: {
      species: "Allium fistulosum",
      authority: "L.",
      family: "Amaryllidaceae",
      habit:
        "Plante vivace en touffes, sans vrai bulbe. Ses feuilles et ses hampes sont creuses, d'où son nom latin.",
      part: "Feuilles vertes et base blanche, fraîches.",
    },
    names: [
      { name: "hành lá", lang: "vi", where: "Việt Nam", gloss: "« l'oignon à feuilles »" },
      { name: "hành hoa", lang: "vi", where: "Hanoï" },
      { name: "cōng", lang: "zh", where: "Chine" },
      { name: "negi", lang: "ja", where: "Japon" },
      { name: "ciboule", lang: "fr", where: "France" },
    ],
    areas: [
      {
        id: "origin",
        label: "Origine : Mongolie, Sibérie, nord-ouest de la Chine",
        ink: "green",
        points: [
          [75, 42],
          [80, 47],
          [86, 51],
          [95, 53],
          [105, 53],
          [115, 51],
          [120, 47],
          [117, 42],
          [110, 39],
          [102, 37],
          [94, 38],
          [85, 39],
        ],
      },
      {
        id: "grown",
        label: "Cultivée : Chine, Corée, Japon, Việt Nam",
        ink: "teal",
        points: [
          [100, 25],
          [103, 33],
          [110, 38],
          [118, 41],
          [126, 43],
          [141, 45],
          [142, 39],
          [136, 34],
          [129, 32],
          [122, 28],
          [117, 23],
          [110, 19],
          [107, 11],
          [105, 9],
          [104, 16],
          [102, 21],
        ],
      },
    ],
    frame: "fit",
    taste: "Un oignon doux et vert. Le blanc pique un peu, le vert est plus herbacé.",
    uses: "Émincée crue sur le phở. À Hanoï, on sert aussi les blancs entiers à part, juste blanchis.",
    substitute: "La cébette, ou le vert des oignons nouveaux.",
    season: "Toute l'année, avec un pic du printemps à l'automne.",
    choose: "Des feuilles fermes et bien vertes, un blanc net, sans partie visqueuse.",
    keep: "Une semaine au réfrigérateur, dans un sac. Racines dans un verre d'eau, elle repousse.",
    note: {
      title: "Au comptoir",
      text: "À Hanoï, on a posé à côté de mon bol une soucoupe de blancs de ciboule à peine ébouillantés. Je les ai croqués entre deux gorgées de bouillon. Essaie : c'est doux, presque sucré.",
      signature: "Hanoï, février 2025",
    },
    record: { number: "030", place: "phố Bát Đàn, Hanoï", date: "22 février 2025" },
    drawing: {
      src: scallionPlate,
      alt: "Gravure coloriée de la ciboule : grosse ombelle sphérique de fleurs crème au sommet d'une hampe creuse, base renflée avec racines ; fleurs isolées notées a et b, légende manuscrite « Allium fistulosum L. », Tab. XXVI.",
      credit:
        "Adolphus Ypey, Vervolg ob de Avbeeldingen der Artseny-Gewassen, tab. XXVI (domaine public)",
    },
    buy: {
      where:
        "Partout, au rayon frais. Les épiceries asiatiques la vendent en grosses bottes, moins chères.",
      units: ["bunch", "stem"],
      defaultQty: 1,
      defaultUnit: "bunch",
      offers: [
        {
          partner: "mekong",
          product: "Botte d'environ 150 g",
          details: "Livraison en Île-de-France sous 24 h",
          kind: "fresh",
          price: 1.2,
        },
        {
          partner: "herbier",
          product: "Sachet de graines de ciboule, 1 g",
          details: "Semis de mars à août",
          kind: "seeds",
          price: 2.4,
        },
      ],
    },
    recipes: [
      { id: "pho-bo", role: "Émincée sur le bol, les blancs servis blanchis à part." },
      { id: "larb-kai", role: "Ciselée dans la salade, avec la menthe et la coriandre." },
    ],
  },
  {
    ref: "star-anise",
    slugs: { fr: "hoi" },
    name: "Hồi",
    lang: "vi",
    of: "de l'anis étoilé",
    category: "spice",
    familyLabel: "Schisandracées",
    lede: "La badiane. Une étoile à huit branches, cueillie verte dans les montagnes de Lạng Sơn, qui donne au bouillon du phở sa note douce.",
    peek: {
      substitute: "anis vert ou fenouil, dans une mousseline",
      where: "épiceries asiatiques, magasins d'épices",
    },
    nature: "plant",
    botany: {
      species: "Illicium verum",
      authority: "Hook.f.",
      family: "Schisandraceae",
      habit:
        "Arbre toujours vert, de 2 à 6 m au Việt Nam. Son fruit est une étoile de six à huit branches, chacune portant une graine.",
      part: "Fruit cueilli avant maturité, séché jusqu'à virer au brun-rouge.",
    },
    names: [
      { name: "hồi", lang: "vi", where: "Việt Nam" },
      { name: "bājiǎo", lang: "zh", where: "Chine", gloss: "« huit cornes »" },
      { name: "badiane", lang: "fr", where: "France", gloss: "du persan bādiyān, « anis »" },
      { name: "anis étoilé", lang: "fr", where: "France" },
    ],
    areas: [
      {
        id: "origin",
        label: "Origine : Guangxi et nord-est du Việt Nam (Lạng Sơn, Cao Bằng)",
        ink: "green",
        points: [
          [104.5, 23.5],
          [106.5, 24.8],
          [109, 25],
          [111.5, 24.5],
          [112.5, 23],
          [111, 21.8],
          [109, 21.5],
          [107.8, 21.5],
          [106.5, 21.8],
          [105.5, 22.3],
        ],
      },
    ],
    frame: "fit",
    taste:
      "Anisé, chaud et doux, plus puissant que l'anis vert. Les deux doivent leur goût à la même molécule, l'anéthol.",
    uses: "Grillée à sec puis infusée dans le bouillon du phở. Elle entre aussi dans le cinq-épices chinois.",
    substitute:
      "Des graines d'anis vert ou de fenouil, plus discrètes, enfermées dans une mousseline.",
    season:
      "Deux récoltes au Việt Nam, en juillet-août et en novembre-décembre. Séchée, on la trouve toute l'année.",
    choose:
      "Des étoiles entières, brun-rouge, à huit branches régulières. Achète-la au rayon alimentaire : sa cousine japonaise, Illicium anisatum, est toxique et ne se distingue pas à l'œil une fois sèche.",
    keep: "Un an dans un bocal fermé, à l'abri de la lumière. Moulue, elle s'évente en quelques mois.",
    note: {
      title: "Au marché",
      text: "Au marché de Kỳ Lừa, les sacs de badiane embaumaient toute l'allée. La marchande triait les étoiles au nombre de branches : huit bien égales, c'est le premier choix. Compte-les aussi, ça ne prend qu'un instant.",
      signature: "Lạng Sơn, avril 2025",
    },
    record: { number: "031", place: "chợ Kỳ Lừa, Lạng Sơn", date: "8 avril 2025" },
    drawing: {
      src: starAnisePlate,
      alt: "Gravure coloriée de l'anis étoilé : rameau aux feuilles lancéolées et fleurs jaunes, grand fruit étoilé brun-rouge en bas ; détails numérotés de 1 à 8 (étamine, carpelle, graines), légende « Anis étoilé », planche 30.",
      credit: "Pierre Jean François Turpin, Flore médicale, pl. 30 (domaine public)",
    },
    buy: {
      where: "Épiceries asiatiques et magasins d'épices. Préfère les étoiles entières à la poudre.",
      units: ["", "g"],
      defaultQty: 50,
      defaultUnit: "g",
      offers: [
        {
          partner: "ferrand",
          product: "Étoiles entières, 50 g",
          details: "Expédition sous 48 h",
          kind: "whole",
          price: 4.5,
        },
        {
          partner: "mekong",
          product: "Sachet de 100 g, origine Việt Nam",
          details: "Livraison en Île-de-France sous 24 h",
          note: "beaucoup d'étoiles cassées",
          kind: "whole",
          price: 3.9,
        },
        {
          partner: "ferrand",
          product: "Badiane moulue, 40 g",
          details: "Expédition sous 48 h",
          kind: "ground",
          price: 3.6,
        },
      ],
    },
    recipes: [
      { id: "pho-bo", role: "Grillée à sec, elle infuse le bouillon pendant toute la cuisson." },
    ],
  },
  {
    ref: "cinnamon-stick",
    slugs: { fr: "que" },
    name: "Quế",
    lang: "vi",
    of: "de la cannelle de Chine",
    category: "spice",
    familyLabel: "Lauracées",
    lede: "La cannelle du Việt Nam. Une écorce épaisse de casse, plus puissante et plus sucrée que la cannelle de Ceylan.",
    peek: {
      substitute: "la cannelle de Ceylan, un peu plus",
      where: "épiceries asiatiques, sous le nom de cassia",
    },
    nature: "plant",
    botany: {
      species: "Cinnamomum cassia",
      authority: "(L.) J.Presl",
      family: "Lauraceae",
      habit:
        "Arbre toujours vert, cultivé en plantations dans le nord du Việt Nam. Dans le Centre, une espèce voisine, Cinnamomum loureiroi, donne la quế Trà My.",
      part: "Écorce séchée, roulée en bâtons épais.",
    },
    names: [
      { name: "quế", lang: "vi", where: "Việt Nam" },
      { name: "ròuguì", lang: "zh", where: "Chine" },
      { name: "cassia", lang: "en", where: "Commerce international" },
      { name: "cannelle de Chine", lang: "fr", where: "France" },
    ],
    areas: [
      {
        id: "origin",
        label: "Origine : Chine du Sud",
        ink: "green",
        points: [
          [100, 22],
          [103, 25.5],
          [107, 26.5],
          [111, 27],
          [116, 26],
          [119, 24.5],
          [116, 22.5],
          [112, 21.3],
          [109, 21.5],
          [106.5, 22],
          [103, 21.8],
        ],
      },
      {
        id: "grown",
        label: "Cultivée : nord et centre du Việt Nam (Yên Bái, Quảng Nam, Quảng Ngãi)",
        ink: "teal",
        points: [
          [103.5, 22.5],
          [105, 23],
          [106.5, 22.5],
          [106.5, 20.5],
          [106.3, 19],
          [107.5, 17],
          [108.5, 15.8],
          [109.2, 14.3],
          [108.6, 13.8],
          [107.5, 15],
          [106, 17],
          [105, 18.6],
          [104.5, 20.5],
        ],
      },
    ],
    frame: "fit",
    taste:
      "Chaude, sucrée, presque piquante. Bien plus franche que la cannelle de Ceylan, plus fine et florale.",
    uses: "Un bâton suffit pour le bouillon du phở, avec [[star-anise|la badiane]]. Le Mexique, lui, cuisine à la cannelle de Ceylan : c'est elle qu'il faut au mole.",
    substitute: "La cannelle de Ceylan, plus douce : prévois-en un peu plus.",
    season: "Épice sèche, disponible toute l'année.",
    choose:
      "Un bâton épais, d'une seule couche, dur et très odorant. La cannelle de Ceylan, elle, s'enroule en fines couches friables.",
    keep: "Un an ou deux en bâtons, dans un bocal fermé. Riche en coumarine, elle se dose : pas de grosses quantités tous les jours.",
    note: {
      title: "Au marché",
      text: "À Văn Yên, les fagots d'écorce sèchent au bord des routes. On m'a fait mâcher un éclat : sucré d'abord, puis ça brûle. Un seul bâton suffit pour ta marmite, crois-moi.",
      signature: "Yên Bái, novembre 2024",
    },
    record: { number: "032", place: "marché de Mậu A, Văn Yên", date: "18 novembre 2024" },
    drawing: {
      src: cinnamonStickPlate,
      alt: "Chromolithographie de la casse de Chine : rameau aux longues feuilles luisantes à trois nervures, panicule de petites fleurs jaune-vert ; détails numérotés de 1 à 7 (fleur, coupe, étamines, pistil, fruit), légende « Cinnamomum Cassia Blume ».",
      credit: "Köhler's Medizinal-Pflanzen, pl. 77 (domaine public)",
    },
    buy: {
      where:
        "Épiceries asiatiques et magasins d'épices, souvent sous le nom de « cannelle de Chine » ou de « cassia ».",
      units: ["stick", "g"],
      defaultQty: 100,
      defaultUnit: "g",
      offers: [
        {
          partner: "mekong",
          product: "Bâtons de quế de Yên Bái, 100 g",
          details: "Livraison en Île-de-France sous 24 h",
          kind: "whole",
          price: 3.5,
        },
        {
          partner: "ferrand",
          product: "Écorce de quế Trà My, 50 g",
          details: "Expédition sous 48 h",
          note: "la plus parfumée",
          kind: "whole",
          price: 6.9,
        },
        {
          partner: "ferrand",
          product: "Quế moulue, 50 g",
          details: "Expédition sous 48 h",
          kind: "ground",
          price: 3.2,
        },
      ],
    },
    recipes: [{ id: "pho-bo", role: "Un bâton dans le bouillon, avec la badiane." }],
  },
  {
    ref: "black-cardamom",
    slugs: { fr: "thao-qua" },
    name: "Thảo quả",
    lang: "vi",
    of: "de la cardamome noire",
    category: "spice",
    familyLabel: "Zingibéracées",
    lede: "La cardamome noire du phở. Un gros fruit ridé, séché au feu de bois dans les montagnes du Nord.",
    peek: {
      substitute: "la cardamome noire de l'Inde",
      where: "épiceries asiatiques, sous le nom de tsaoko",
    },
    nature: "plant",
    botany: {
      species: "Lanxangia tsao-ko",
      authority: "(Crevost & Lemarié) M.F.Newman & Škorničk.",
      family: "Zingiberaceae",
      habit:
        "Grande herbe vivace à rhizome, cousine du gingembre, autrefois nommée Amomum tsao-ko. Elle pousse au-dessus de 1 000 m, sous le couvert de la forêt.",
      part: "Fruit séché au-dessus d'un feu, puis fendu pour ses graines.",
    },
    names: [
      { name: "thảo quả", lang: "vi", where: "Việt Nam" },
      { name: "tò ho", lang: "vi", where: "Lào Cai" },
      { name: "cǎoguǒ", lang: "zh", where: "Chine", gloss: "« fruit d'herbe »" },
      { name: "cardamome noire", lang: "fr", where: "France" },
    ],
    areas: [
      {
        id: "origin",
        label: "Origine : Yunnan et hautes terres du nord du Việt Nam",
        ink: "green",
        points: [
          [98.5, 22],
          [98.8, 25.5],
          [101, 26.8],
          [104, 26.2],
          [105.8, 24],
          [105.5, 22.5],
          [104.2, 21.4],
          [102.5, 21],
          [101, 21.5],
          [99.5, 21.6],
        ],
      },
    ],
    frame: "fit",
    taste:
      "Fumé, résineux, avec une fraîcheur presque mentholée. Rien à voir avec la cardamome verte.",
    uses: "Fendue, grillée à sec, puis plongée dans le bouillon du phở avec [[star-anise|la badiane]] et [[cinnamon-stick|la cannelle]].",
    substitute: "La cardamome noire de l'Inde, Amomum subulatum, plus petite et fumée elle aussi.",
    season:
      "Récoltée d'août à octobre et séchée au feu sur place. Sèche, on la trouve toute l'année.",
    choose:
      "Des fruits entiers, durs, brun foncé, avec une nette odeur de fumée. La cardamome noire indienne a des gousses plus petites.",
    keep: "Un an entière, en bocal fermé. Ouvre-la au dernier moment.",
    note: {
      title: "Au marché",
      text: "Au marché de Sa Pa, une femme hmong m'a mis un fruit dans la main et m'a dit de le sentir. Ça sentait le feu de camp. Fais-le griller une minute avant de le casser, l'odeur double.",
      signature: "Sa Pa, octobre 2024",
    },
    record: { number: "033", place: "marché de Sa Pa, Lào Cai", date: "26 octobre 2024" },
    drawing: { alt: "" },
    buy: {
      where:
        "Épiceries asiatiques, au rayon épices, parfois sous le nom de « cardamome chinoise » ou de « tsaoko ».",
      units: ["", "g"],
      defaultQty: 50,
      defaultUnit: "g",
      offers: [
        {
          partner: "mekong",
          product: "Fruits entiers, 50 g",
          details: "Livraison en Île-de-France sous 24 h",
          kind: "whole",
          price: 4.2,
        },
        {
          partner: "ferrand",
          product: "Tsaoko du Việt Nam, 30 g",
          details: "Expédition sous 48 h",
          note: "fumé à souhait",
          kind: "whole",
          price: 5.9,
        },
      ],
    },
    recipes: [{ id: "pho-bo", role: "Fendue et grillée, elle donne au bouillon sa note fumée." }],
  },
  {
    ref: "fish-sauce",
    slugs: { fr: "nuoc-mam" },
    name: "Nước mắm",
    lang: "vi",
    of: "du nước mắm",
    category: "condiment",
    lede: "La sauce de poisson. Des anchois et du sel, rien d'autre, et un an de patience dans des cuves de bois.",
    peek: {
      substitute: "la sauce soja claire, sans poisson",
      where: "épiceries asiatiques, appellation Phú Quốc",
    },
    nature: "fermented",
    making:
      "Des anchois frais, les cá cơm, sont mêlés à du sel, environ trois parts de poisson pour une de sel. À Phú Quốc, ils fermentent douze à dix-huit mois dans de grandes cuves de bois cerclées de rotin, puis on soutire le jus.",
    names: [
      { name: "nước mắm", lang: "vi", where: "Việt Nam", gloss: "« eau de poisson »" },
      { name: "nuoc-mâm", lang: "fr", where: "France" },
      { name: "nam pla", lang: "th", where: "Thaïlande" },
      { name: "nam pa", lang: "lo", where: "Laos" },
    ],
    areas: [
      {
        id: "origin",
        label: "Production : côtes du Việt Nam, île de Phú Quốc",
        ink: "green",
        points: [
          [103.6, 10.6],
          [104.3, 9.9],
          [105.3, 8.7],
          [106.8, 9.8],
          [108.4, 11],
          [109.4, 12.6],
          [109.1, 15],
          [107.6, 16.8],
          [105.8, 19],
          [107.6, 21.4],
          [105.4, 20.6],
          [105.4, 18.6],
          [107.6, 15.6],
          [108.5, 12.5],
          [106.6, 10.8],
          [105, 10.4],
        ],
      },
    ],
    frame: "fit",
    taste: "Salé, profond, très umami. Plus il est riche en azote, moins il paraît salé.",
    uses: "Il sale le bouillon du phở en fin de cuisson et fait la sauce du bún chả. En Thaïlande, on le pile dans le som tam.",
    substitute:
      "La sauce soja claire, pour une version sans poisson. Le goût change, le salé reste.",
    season: "Toute l'année. À Phú Quốc, les anchois se pêchent surtout d'août à novembre.",
    choose:
      "Regarde le degré d'azote sur l'étiquette : à partir de 30 °N, c'est la qualité supérieure. Le nước mắm nhĩ, le premier jus, est le plus fin.",
    keep: "Bouchon bien fermé, à l'abri de la lumière et de la chaleur. Il fonce en vieillissant.",
    note: {
      title: "À la fabrique",
      text: "Dans une nhà thùng de Dương Đông, le patron a ouvert le robinet d'une cuve pour me faire goûter le premier jus. Une goutte sur le dos de la main a suffi. Fais pareil en boutique si on te laisse : un bon nước mắm finit rond, pas âpre.",
      signature: "Phú Quốc, janvier 2025",
    },
    record: { number: "034", place: "nhà thùng de Dương Đông, Phú Quốc", date: "12 janvier 2025" },
    drawing: {
      src: fishSaucePlate,
      alt: "Planche de naturaliste montrant deux anchois découpés et collés sur papier ancien : en haut une gravure coloriée avec sa notice imprimée « L'anchois ordinaire… De la Méditerranée », en bas un second anchois annoté à la plume ; en pied, la mention manuscrite « Engraulis encrasicholus L. (Europa in littoribus) ».",
      credit:
        "Cuvier, Le Règne animal, Poissons pl. 104 — Iconographia Zoologica, Université d'Amsterdam (domaine public)",
    },
    buy: {
      where:
        "Épiceries asiatiques. Cherche l'appellation Phú Quốc, protégée dans l'Union européenne depuis 2012, et le degré d'azote sur l'étiquette.",
      units: ["tbsp", "ml", "l"],
      defaultQty: 500,
      defaultUnit: "ml",
      offers: [
        {
          partner: "mekong",
          product: "Bouteille de 500 ml, 30 °N",
          details: "Livraison en Île-de-France sous 24 h",
          kind: "bottle",
          price: 4.9,
        },
        {
          partner: "ferrand",
          product: "Phú Quốc, premier jus, 40 °N, 250 ml",
          details: "Expédition sous 48 h",
          note: "à goûter pur",
          kind: "bottle",
          price: 9.5,
        },
        {
          partner: "mekong",
          product: "Bouteille de 1 l, pour la cuisine de tous les jours",
          details: "Livraison en Île-de-France sous 24 h",
          kind: "bottle",
          price: 3.8,
        },
      ],
    },
    recipes: [
      { id: "bun-cha", role: "La base de la sauce où l'on trempe tout." },
      { id: "som-tam", role: "Pilé avec le citron vert et le sucre de palme, il sale la salade." },
      { id: "pho-bo", role: "Le dernier assaisonnement du bouillon." },
    ],
  },
];

export const utensilSheets: UtensilSheet[] = [
  {
    id: "sticky-rice-steamer",
    slugs: { fr: "huad" },
    name: "Huad et mo nueng",
    lang: "lo",
    of: "un huad",
    category: "steam",
    categoryLabel: "Cuisson vapeur",
    region: "Laos, Isan",
    lede: "Le panier conique et sa marmite. Le riz gluant cuit dans la vapeur, sans jamais toucher l'eau.",
    peek: {
      fallback: "un panier vapeur tapissé d'un linge humide",
      where: "épiceries asiatiques, souvent en kit avec la marmite",
    },
    names: [
      { name: "huad", lang: "lo", gloss: "le panier conique" },
      { name: "mo nueng", lang: "lo", gloss: "la marmite à vapeur" },
      { name: "tip khao", lang: "lo", gloss: "le panier à couvercle où l'on sert le riz" },
      { name: "kratip", lang: "th", gloss: "le même panier de service, en Isan" },
    ],
    history:
      "Le riz gluant est l'aliment de base du Laos et de l'Isan, le nord-est de la Thaïlande. On le trempe, puis on le cuit à la vapeur dans un cône de bambou tressé posé sur une marmite à col étroit. La vapeur traverse le riz sans que l'eau le touche : les grains restent entiers et collent sans devenir pâteux. Une fois cuit, il passe dans un petit panier à couvercle, où chacun le prend à la main.",
    areas: [
      {
        id: "grown",
        label: "Usage quotidien : Laos, Isan",
        ink: "teal",
        points: [
          [100.1, 20.4],
          [101.2, 22.4],
          [102.2, 22.4],
          [104, 20.8],
          [106.5, 17.5],
          [107.6, 14.7],
          [106, 13.9],
          [104.5, 14.3],
          [102.5, 14.2],
          [101.5, 15.5],
          [101, 17.6],
          [100.3, 18.5],
        ],
      },
    ],
    frame: "fit",
    materials:
      "Le huad est en bambou tressé serré. Le mo nueng est une marmite en aluminium, dont le col reçoit la pointe du cône.",
    steps: [
      "Fais tremper le riz gluant une nuit, quatre heures au minimum.",
      "Verse 5 cm d'eau dans la marmite et porte à gros bouillons. L'eau ne doit jamais toucher le riz.",
      "Égoutte le riz dans le panier mouillé, couvre-le d'un linge et laisse cuire 15 minutes.",
      "Retourne le bloc de riz d'un coup de poignet dans le panier, puis compte encore 5 à 10 minutes.",
      "Étale-le sur un plateau en bois, évente-le pour chasser la vapeur, puis range-le dans le tip khao.",
    ],
    care: {
      before:
        "Fais tremper un panier neuf plusieurs heures, une nuit si possible, pour lui ôter son goût de bambou. Mouille-le avant chaque cuisson.",
      after: "Gratte le riz collé, puis rince à l'eau claire, sans savon.",
      store:
        "Laisse-le sécher complètement, au soleil si possible, avant de le ranger au sec. Humide, il moisit.",
    },
    fallback:
      "Si tu n'en as pas, prends un panier vapeur ou une passoire fine tapissée d'un linge humide, sur une casserole couverte. Retourne le riz à mi-cuisson de la même façon.",
    record: {
      number: "012",
      provenance: "marché Phosy, Luang Prabang",
      materials: "bambou tressé, aluminium",
      acquired: "3 novembre 2024, 45 000 kips",
      state: "bambou bruni par la vapeur, une maille relâchée au bord",
    },
    sketch: {
      src: stickyRiceSteamerSketch,
      alt: "Croquis annoté du huad posé dans le col de sa marmite. Notes manuscrites : un linge humide ; huad : bambou tressé serré ; col étroit : le cône s'y cale ; mo nueng : aluminium ; eau : 5 cm, jamais au contact du riz ; hauteur ≈ 28 cm. Marché Phosy, Luang Prabang, novembre 2024.",
    },
    buy: {
      where: "Épiceries asiatiques, au rayon ustensiles, souvent en kit avec la marmite.",
      offers: [
        {
          partner: "ustensiles",
          product: "Kit huad et marmite en aluminium, Ø 28 cm",
          details: "Expédié sous 48 h",
          kind: "kit",
          price: 34,
        },
        {
          partner: "mekong",
          product: "Huad seul, bambou tressé, 28 cm",
          details: "Retrait en boutique ou livraison sous 24 h",
          note: "prends-en deux, ils s'usent",
          kind: "single",
          price: 8.5,
        },
        {
          partner: "ustensiles",
          product: "Tip khao, panier de service à couvercle",
          details: "Expédié sous 48 h",
          kind: "serving",
          price: 12,
        },
      ],
    },
    recipes: [{ id: "larb-kai", role: "Le riz gluant qui l'accompagne, pris à la main." }],
  },
  {
    id: "molcajete",
    slugs: { fr: "molcajete" },
    name: "Molcajete",
    lang: "es",
    of: "un molcajete",
    category: "mortar",
    categoryLabel: "Mortier",
    region: "Mexique",
    lede: "Le mortier de pierre volcanique. Trois pieds, un pilon de la même pierre, et des salsas qui gardent leur mâche.",
    peek: {
      fallback: "un mortier en granit, ou un mixeur par à-coups",
      where: "épiceries mexicaines, boutiques d'ustensiles",
    },
    names: [
      { name: "molcajete", lang: "es", gloss: "le mortier" },
      { name: "tejolote", lang: "es", gloss: "le pilon, du nahuatl texolotl" },
      { name: "molcaxitl", lang: "nah", gloss: "de molli, la sauce, et caxitl, le bol" },
    ],
    history:
      "Le molcajete vient de Mésoamérique, où les Aztèques et les Mayas s'en servaient déjà. Son nom vient du nahuatl molcaxitl, le bol à sauce. Le vrai est taillé dans un seul bloc de basalte poreux, pilon compris. On y prépare toujours salsas et guacamole, et sa pierre garde si bien la chaleur qu'on y sert des plats brûlants.",
    areas: [
      {
        id: "origin",
        label: "Origine : Mésoamérique, du centre du Mexique au Guatemala",
        ink: "green",
        points: [
          [-105.5, 22],
          [-100, 23],
          [-97.5, 21],
          [-95, 18.7],
          [-91, 18.6],
          [-88.5, 21.4],
          [-87, 18],
          [-88.5, 15.5],
          [-89.5, 13.8],
          [-91.5, 14],
          [-94.5, 16],
          [-98, 16.2],
          [-102, 18],
          [-105.5, 20],
        ],
      },
    ],
    frame: "fit",
    materials:
      "Basalte vésiculé, taillé d'un seul bloc. Méfie-toi des imitations en béton mêlé de grains volcaniques.",
    steps: [
      "Pose le molcajete sur un torchon plié, il ne glissera pas.",
      "Écrase d'abord l'ail avec le gros sel, en roulant le tejolote contre les parois.",
      "Ajoute les piments grillés, puis les tomates, une poignée à la fois.",
      "Broie en cercles, sans taper : tu veux une sauce grenue, pas une purée.",
      "Sers dans le molcajete, il garde la sauce à bonne température.",
    ],
    care: {
      before:
        "Culotte-le avant le premier usage : broie du riz blanc cru, rince, et recommence jusqu'à ce que le riz ne grisaille plus. Finis par une pâte d'ail.",
      after:
        "Rince à l'eau chaude avec une brosse dure, sans savon de préférence : la pierre poreuse garde les odeurs.",
      store: "Laisse-le sécher à l'air libre avant de le ranger.",
    },
    fallback:
      "Si tu n'en as pas, prends un mortier en granit, ou un mixeur par à-coups. La sauce sera plus lisse.",
    record: {
      number: "013",
      provenance: "marché de Cholula, Puebla",
      materials: "basalte noir taillé d'un bloc",
      acquired: "17 janvier 2025, 650 pesos",
      state: "culotté au riz trois fois, plus un grain de sable",
    },
    sketch: {
      src: molcajeteSketch,
      alt: "Croquis annoté du molcajete et de son pilon posé sur le bord. Notes manuscrites : tejolote ; basalte poreux, d'un seul bloc ; trois pieds ; culotté au riz, avant le premier usage ; Ø ≈ 20 cm. Marché de Cholula, Puebla.",
    },
    buy: {
      where:
        "Épiceries mexicaines et boutiques d'ustensiles. Vérifie que la pierre est taillée d'un seul bloc.",
      offers: [
        {
          partner: "ustensiles",
          product: "Molcajete en basalte, Ø 20 cm, avec tejolote",
          details: "Pierre brute, à culotter",
          kind: "stone",
          price: 59,
        },
        {
          partner: "ustensiles",
          product: "Petit molcajete de service, Ø 15 cm",
          details: "Expédié sous 48 h",
          note: "pour servir la salsa",
          kind: "serving",
          price: 32,
        },
      ],
    },
    recipes: [{ id: "mole-poblano", role: "Pour broyer les épices grillées, une à une." }],
  },
  {
    id: "tagine",
    slugs: { fr: "tajine" },
    name: "Tajine",
    lang: "fr",
    of: "un tajine",
    category: "simmer",
    categoryLabel: "Mijotage",
    region: "Maroc",
    lede: "Le plat de terre au couvercle conique. Il mijote à feu doux, et la vapeur retombe sur la viande.",
    peek: {
      fallback: "une cocotte en fonte, à feu très doux",
      where: "épiceries orientales, magasins d'ustensiles",
    },
    names: [
      { name: "ṭajin", lang: "ar", gloss: "l'ustensile et le plat qu'on y cuit" },
      { name: "kanoun", lang: "ar", gloss: "le brasero de terre où il mijote" },
      { name: "tágēnon", lang: "grc", gloss: "la poêle, son ancêtre possible" },
    ],
    history:
      "Le mot vient de l'arabe ṭajin, peut-être du grec tágēnon, la poêle. Au Maroc, le tajine désigne à la fois l'ustensile et le plat qu'on y cuit. Son couvercle conique condense la vapeur et la renvoie vers le fond : la viande braise presque sans eau. On le pose traditionnellement sur un kanoun, un brasero de terre garni de braises.",
    areas: [
      {
        id: "grown",
        label: "Usage quotidien : Maroc, Algérie",
        ink: "teal",
        points: [
          [-13, 27.7],
          [-9.8, 30.5],
          [-9.3, 33],
          [-6, 35.8],
          [-2, 35.2],
          [2, 36.6],
          [8.6, 36.9],
          [8, 33],
          [6, 31],
          [3, 30.5],
          [-2, 29.5],
          [-8.7, 27.7],
        ],
      },
    ],
    frame: "fit",
    materials:
      "Terre cuite, brute ou vernissée. Un tajine de cuisson est épais et sobre ; les tajines peints sont souvent faits pour servir.",
    steps: [
      "Huile le fond et tapisse-le d'oignons émincés : ils protègent la viande.",
      "Pose la viande et les épices, avec un fond d'eau seulement.",
      "Mets le tajine sur un diffuseur, à feu doux, et ferme le couvercle.",
      "Laisse mijoter sans soulever le couvercle trop souvent : la vapeur fait le travail.",
      "Sers dans le tajine, à même la table.",
    ],
    care: {
      before:
        "Culotte un tajine neuf : trempe-le au moins une heure, frotte l'intérieur d'huile d'olive, passe-le au four doux et laisse-le refroidir dedans.",
      after:
        "Lave à l'eau chaude, sans détergent fort. Jamais d'eau froide sur un tajine chaud, ni de tajine froid sur un feu vif.",
      store: "Laisse-le sécher complètement avant de le ranger, couvercle posé.",
    },
    fallback:
      "Si tu n'en as pas, prends une cocotte en fonte à couvercle lourd, à feu très doux. Mets moins d'eau que d'habitude.",
    record: {
      number: "014",
      provenance: "quartier des potiers d'Aïn Nokbi, Fès",
      materials: "terre cuite vernissée",
      acquired: "6 juin 2024, 120 dirhams",
      state: "fond noirci par les braises, couvercle intact",
    },
    sketch: {
      src: tagineSketch,
      alt: "Croquis annoté du tajine, plat et couvercle conique. Notes manuscrites : couvercle conique en terre cuite ; la vapeur retombe ; sur diffuseur ; jamais d'eau froide ; Ø ≈ 30 cm. Quartier des potiers d'Aïn Nokbi, Fès.",
    },
    buy: {
      where:
        "Épiceries orientales et magasins d'ustensiles. Pour cuire, choisis un tajine de cuisson, pas un tajine décoratif.",
      offers: [
        {
          partner: "ustensiles",
          product: "Tajine de cuisson en terre cuite, Ø 30 cm",
          details: "Expédié sous 48 h, emballage renforcé",
          kind: "clay",
          price: 29,
        },
        {
          partner: "ustensiles",
          product: "Diffuseur de chaleur en fonte, Ø 21 cm",
          details: "Gaz et plaques électriques",
          note: "indispensable",
          kind: "single",
          price: 14.5,
        },
      ],
    },
    recipes: [
      {
        id: "mrouzia-tagine",
        role: "Pour mijoter longuement l'agneau au miel et au ras el hanout.",
      },
    ],
  },
  {
    id: "krok",
    slugs: { fr: "krok" },
    name: "Krok",
    lang: "th",
    of: "un krok",
    category: "mortar",
    categoryLabel: "Mortier",
    region: "Isan, Laos",
    lede: "Le mortier de terre et son pilon de bois. On n'y broie pas, on meurtrit : c'est l'outil du som tam.",
    peek: {
      fallback: "un saladier solide et un rouleau à pâtisserie",
      where: "épiceries asiatiques bien fournies",
    },
    names: [
      { name: "krok din", lang: "th", gloss: "le mortier de terre" },
      { name: "sak mai", lang: "th", gloss: "le pilon de bois" },
      { name: "pok pok", lang: "th", gloss: "le bruit du pilon dans la terre" },
    ],
    history:
      "Le mortier de terre à pilon de bois est un vieil ustensile du nord-est de la Thaïlande et du Laos. Il sert d'abord au som tam, la salade de papaye verte pilée, née chez les Lao. Plus léger que le mortier de granit, il meurtrit les légumes sans les réduire en purée. Les Thaïs appellent son bruit « pok pok ».",
    areas: [
      {
        id: "grown",
        label: "Usage quotidien : Isan, Laos",
        ink: "teal",
        points: [
          [100.1, 20.4],
          [101.2, 22.4],
          [102.2, 22.4],
          [104, 20.8],
          [106.5, 17.5],
          [107.6, 14.7],
          [106, 13.9],
          [104.5, 14.3],
          [102.5, 14.2],
          [101.5, 15.5],
          [101, 17.6],
          [100.3, 18.5],
        ],
      },
    ],
    frame: "fit",
    materials:
      "Terre cuite brute, cuite une seule fois à température modérée, donc fragile. Pilon en bois dur.",
    steps: [
      "Pile d'abord l'ail et les piments.",
      "Ajoute les haricots kilomètre et les tomates, écrase-les à peine.",
      "Verse la papaye râpée, le citron vert, le sucre de palme et la sauce de poisson.",
      "Frappe d'une main et retourne de l'autre avec une cuillère, au rythme du pilon.",
      "Goûte et rectifie : acide, salé, sucré, piquant.",
    ],
    care: {
      before: "Rince-le à l'eau tiède avant le premier usage.",
      after: "Rince à l'eau tiède, sans savon : la terre poreuse en prendrait l'odeur.",
      store:
        "Laisse sécher complètement, pilon compris, sinon le bois moisit. Évite les chocs, la terre se fend vite.",
    },
    fallback:
      "Si tu n'en as pas, prends un saladier solide et le bout d'un rouleau à pâtisserie. Frappe doucement : tu veux meurtrir, pas broyer.",
    record: {
      number: "015",
      provenance: "marché de nuit, Khon Kaen",
      materials: "terre cuite brute, pilon en bois",
      acquired: "20 novembre 2024, 250 bahts",
      state: "un éclat au bord, sinon intact",
    },
    sketch: {
      src: krokSketch,
      alt: "Croquis annoté du krok, son pilon en bois dressé dans la papaye. Notes manuscrites : pilon en bois ; pilon + cuillère, « pok pok » ; terre cuite brute ; meurtrir, pas broyer ; Ø ≈ 25 cm. Marché de nuit, Khon Kaen.",
    },
    buy: {
      where:
        "Épiceries asiatiques bien fournies et boutiques d'ustensiles. Le transport est risqué : vérifie l'emballage.",
      offers: [
        {
          partner: "ustensiles",
          product: "Krok en terre cuite et pilon en bois, Ø 25 cm",
          details: "Expédié sous 48 h, emballage renforcé",
          kind: "kit",
          price: 39,
        },
        {
          partner: "mekong",
          product: "Pilon en bois de rechange, 30 cm",
          details: "Retrait en boutique ou livraison sous 24 h",
          kind: "single",
          price: 9.5,
        },
      ],
    },
    recipes: [{ id: "som-tam", role: "Pour piler la papaye sans la réduire en purée." }],
  },
  {
    id: "couscoussier",
    slugs: { fr: "couscoussier" },
    name: "Keskes",
    lang: "ar",
    of: "un keskes",
    category: "steam",
    categoryLabel: "Cuisson vapeur",
    region: "Maghreb",
    lede: "La marmite et son panier percé. Le bouillon cuit en bas, la semoule gonfle en haut, dans sa vapeur.",
    peek: {
      fallback: "une passoire métallique sur un faitout",
      where: "épiceries orientales, magasins d'ustensiles",
    },
    names: [
      { name: "keskes", lang: "ar", gloss: "le panier percé du haut" },
      { name: "taseksut", lang: "ber" },
      { name: "couscoussier", lang: "fr", gloss: "la marmite et son panier" },
    ],
    history:
      "Le couscous est inscrit depuis 2020 au patrimoine immatériel de l'Unesco, au nom de l'Algérie, de la Mauritanie, du Maroc et de la Tunisie. Des ustensiles proches du couscoussier ont été retrouvés à Tiaret, en Algérie, datés du IXe siècle. Les premières recettes écrites de couscous figurent dans des livres de cuisine arabes du XIIIe siècle. Le couscoussier, autrefois en terre cuite percée, se fait aujourd'hui en aluminium ou en inox.",
    areas: [
      {
        id: "grown",
        label: "Usage quotidien : Maghreb, Mauritanie",
        ink: "teal",
        points: [
          [-17, 21],
          [-16.5, 16.5],
          [-12, 14.8],
          [-5.5, 16],
          [-5, 19],
          [3, 22],
          [11, 24.5],
          [11.5, 33],
          [10.5, 37.2],
          [3, 36.9],
          [-2, 35.2],
          [-6, 35.8],
          [-9.8, 30],
          [-13, 27.5],
        ],
      },
    ],
    frame: "fit",
    materials:
      "Aluminium ou inox aujourd'hui, terre cuite autrefois. Deux pièces : la marmite et le panier percé qui s'y emboîte.",
    steps: [
      "Mouille la semoule d'eau salée, roule-la entre tes paumes, puis huile-la.",
      "Lute la jointure entre marmite et panier avec une bande de tissu enduite de pâte, pour que la vapeur ne fuie pas.",
      "Verse la semoule dans le panier sans tasser, sur le bouillon frémissant. Compte 15 à 20 minutes une fois que la vapeur la traverse.",
      "Renverse-la dans un grand plat, arrose-la d'eau et égrène-la du bout des doigts.",
      "Recommence deux fois. Au dernier passage, ajoute le beurre.",
    ],
    care: {
      before: "Lave un couscoussier neuf à l'eau chaude savonneuse et rince bien.",
      after:
        "Débouche les trous du panier avec une brosse. Pas de tampon métallique sur l'aluminium.",
      store: "Range-le bien sec, le panier dans la marmite.",
    },
    fallback:
      "Si tu n'en as pas, pose une passoire métallique sur un faitout et lute la jointure d'un torchon humide. La semoule ne doit jamais toucher le bouillon.",
    record: {
      number: "016",
      provenance: "place Seffarine, Fès",
      materials: "cuivre étamé",
      acquired: "8 juin 2024, 650 dirhams",
      state: "étamage usé au fond, une poignée ressoudée",
    },
    sketch: {
      src: couscoussierSketch,
      alt: "Croquis annoté du couscoussier, le keskes posé sur la marmite. Notes manuscrites : 3 passages vapeur, semoule non tassée ; panier percé ; jointure lutée ; en bas : bouillon, ≈ 6 l. Place Seffarine, Fès.",
    },
    buy: {
      where:
        "Épiceries orientales et magasins d'ustensiles. L'inox dure plus longtemps, l'aluminium chauffe plus vite.",
      offers: [
        {
          partner: "ustensiles",
          product: "Couscoussier en aluminium, 6 l",
          details: "Expédié sous 48 h",
          kind: "kit",
          price: 32,
        },
        {
          partner: "ustensiles",
          product: "Couscoussier en inox, 8 l, fond induction",
          details: "Expédié sous 48 h",
          note: "pour les grandes tablées",
          kind: "kit",
          price: 74,
        },
      ],
    },
    recipes: [],
  },
  {
    id: "noodle-basket",
    slugs: { fr: "vot-trung" },
    name: "Vợt trụng",
    lang: "vi",
    of: "un vợt trụng",
    category: "blanch",
    categoryLabel: "Blanchiment",
    region: "Việt Nam",
    lede: "Le petit panier à long manche du marchand de phở. Une portion de nouilles, une ou deux secondes dans l'eau bouillante, et le bol est prêt.",
    peek: {
      fallback: "une petite passoire à manche",
      where: "épiceries asiatiques, rayon ustensiles",
    },
    names: [
      { name: "vợt trụng", lang: "vi", gloss: "l'épuisette à ébouillanter" },
      { name: "vợt trụng bánh phở", lang: "vi", gloss: "celle des nouilles de phở" },
      { name: "vợt lưới", lang: "vi", gloss: "l'épuisette en grillage" },
    ],
    history:
      "Le phở naît au début du XXe siècle dans le Nord du Việt Nam, dans la province de Nam Định puis à Hanoï. Les premiers marchands portaient leur cuisine à l'épaule, au bout d'une palanche : c'était le gánh phở. Les nouilles fraîches, déjà cuites, ne font que passer dans l'eau bouillante pour se réchauffer. Le vợt trụng sert à ce geste, bol après bol.",
    areas: [
      {
        id: "grown",
        label: "Usage quotidien : tout le Việt Nam",
        ink: "teal",
        points: [
          [102.2, 22.4],
          [105.5, 23.3],
          [107.8, 21.6],
          [106.6, 20.3],
          [105.8, 18.9],
          [107.5, 16.6],
          [109.3, 13.5],
          [109.2, 11.2],
          [106.8, 9.6],
          [105, 8.6],
          [104.6, 10.3],
          [106.1, 11.8],
          [107.4, 14.7],
          [105.4, 17.5],
          [104, 19.4],
          [103, 21],
        ],
      },
    ],
    frame: "fit",
    materials:
      "Un panier profond en grillage d'inox, d'environ 14 cm de diamètre. Un long manche en bois ou en bambou, qui ne chauffe pas, souvent terminé par un crochet.",
    steps: [
      "Garde une petite casserole d'eau à gros bouillons, à part du bouillon.",
      "Mets une seule portion de bánh phở dans le panier : l'eau doit circuler.",
      "Plonge le panier, secoue-le, ressors-le : une ou deux secondes suffisent pour des nouilles fraîches.",
      "Égoutte d'un coup sec et renverse les nouilles dans un bol chaud.",
      "Pose la viande et verse le bouillon brûlant par-dessus.",
    ],
    care: {
      before: "Lave-le à l'eau chaude savonneuse avant le premier usage et rince bien.",
      after: "Brosse le grillage à l'eau chaude tout de suite, avant que l'amidon ne sèche.",
      store: "Suspends-le par son crochet, manche bien sec.",
    },
    fallback:
      "Si tu n'en as pas, une petite passoire à manche ou une large écumoire font l'affaire. Plonge et ressors aussitôt, sans laisser les nouilles dans l'eau.",
    record: {
      number: "017",
      provenance: "chợ Đồng Xuân, Hanoï",
      materials: "grillage d'inox, manche en bambou",
      acquired: "9 mars 2025, 60 000 đồng",
      state: "grillage un peu cabossé, manche noirci au bout",
    },
    sketch: {
      src: noodleBasketSketch,
      alt: "Croquis annoté du vợt trụng plongé dans la marmite d'eau bouillante. Notes manuscrites : manche bambou, crochet pour pendre ; grillage inox, Ø ≈ 14 cm ; 1 à 2 s ; 1 portion à la fois. Chợ Đồng Xuân, Hanoï.",
    },
    buy: {
      where:
        "Épiceries asiatiques, au rayon ustensiles, et boutiques d'équipement pour la restauration.",
      offers: [
        {
          partner: "mekong",
          product: "Vợt trụng en inox, manche en bois, Ø 14 cm",
          details: "Retrait en boutique ou livraison sous 24 h",
          kind: "single",
          price: 8.9,
        },
        {
          partner: "ustensiles",
          product: "Lot de 2 paniers à nouilles, Ø 12 et 14 cm",
          details: "Expédié sous 48 h",
          note: "un pour les nouilles, un pour les germes de soja",
          kind: "kit",
          price: 15.5,
        },
      ],
    },
    recipes: [
      { id: "pho-bo", role: "Réchauffe chaque portion de bánh phở juste avant le bouillon." },
    ],
  },
];

/** What each recipe needs to be cooked — the encyclopedia's utensils carry a `ref`. */
export const recipeEquipment: Record<string, EquipmentItem[]> = {
  "pho-bo": [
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
  ],
};

/* ===== Gestures — « Gestes », the techniques the recipes call for ==========
   A sheet per gesture: a cut, a way of cooking, of binding, of pounding, of
   keeping. A cut is drawn by its `CutGauge`, life size; the rest by a sketch of
   the hand at work (the striped placeholder until one exists). Gestures never
   enter the shopping list. */

/** What a gesture does — the tab's sections, in this order. */
export type TechniqueFamily = "cut" | "cook" | "bind" | "pound" | "keep";

export const TECHNIQUE_FAMILIES: Record<TechniqueFamily, string> = {
  cut: "Couper",
  cook: "Cuire",
  bind: "Lier et émulsionner",
  pound: "Piler et broyer",
  keep: "Fermenter et conserver",
};

/** A tool a gesture needs — a utensil of the encyclopedia when it has a `ref`. */
export interface TechniqueTool {
  /** Utensil id when the encyclopedia has a sheet on it */
  ref?: string;
  name: string;
  /** What to know about it for this gesture */
  note?: string;
}

/** One sheet of the encyclopedia's gesture side. */
export interface TechniqueSheet {
  id: string;
  slugs: { fr: string };
  name: string;
  family: TechniqueFamily;
  /** Under the tile's name: the measure of a cut, what the gesture is done to otherwise */
  sub: string;
  /** Language of `sub` when it is a foreign name (« gǔn dāo kuài, rangiri ») */
  subLang?: string;
  lede: string;
  /** What the preview card answers — a few words written for it */
  peek: { tool: string; measure: string };
  /** A cut is drawn life size; any other gesture has a sketch */
  gauge?: Pick<CutGaugeProps, "shape" | "section" | "length" | "thickness" | "angle">;
  sketch?: EncyclopediaDrawing;
  /** « Ailleurs on dit » — the gesture's names in other kitchens */
  names: EncyclopediaName[];
  /** The gesture, step by step — tutoiement; may cite a sheet as « [[ref|texte]] » */
  steps: string[];
  /** « Le piège » — the common mistake and how to avoid it */
  trap: string;
  tools: TechniqueTool[];
  /** The bristol card: the journal's record of where the explorer learned it */
  record: { number: string; measure: string; tool: string; learned: string };
  note?: EncyclopediaNote;
  /** What the see-all link says after « Voir les N recettes » (« avec une julienne ») */
  which: string;
  /** Ordered from indispensable to incidental — three at most are shown */
  recipes: EncyclopediaMention[];
}

export const techniqueSheets: TechniqueSheet[] = [
  /* ----- Couper ----- */
  {
    id: "julienne",
    slugs: { fr: "julienne" },
    name: "Julienne",
    family: "cut",
    sub: "1 à 2 mm × 4 à 5 cm",
    lede: "Des bâtonnets fins comme des allumettes, tous de la même taille : ils cuisent ensemble et croquent pareil.",
    peek: { tool: "un couteau d'office, une mandoline", measure: "1 à 2 mm de côté, 5 cm de long" },
    gauge: { shape: "stick", section: [1, 2], length: [40, 50] },
    names: [
      { name: "qiē sī", lang: "zh", where: "Chine", gloss: "couper en fils" },
      { name: "sengiri", lang: "ja", where: "Japon", gloss: "la coupe en mille" },
      { name: "thái sợi", lang: "vi", where: "Việt Nam", gloss: "trancher en fils" },
    ],
    steps: [
      "Coupe le légume en tronçons de 5 cm, puis retire une fine tranche sur un côté pour qu'il tienne à plat.",
      "Taille des plaques de 1 à 2 mm d'épaisseur, au couteau ou à la mandoline.",
      "Empile trois ou quatre plaques et détaille-les en bâtonnets de la même largeur.",
    ],
    trap: "Des plaques d'épaisseur inégale donnent des bâtonnets inégaux : les fins cuisent avant les gros. Règle l'épaisseur sur la plaque, pas sur le bâtonnet.",
    tools: [
      {
        name: "Couteau d'office ou éminceur",
        note: "bien affûté : une lame émoussée écrase la carotte au lieu de la trancher",
      },
      { name: "Mandoline", note: "pour les plaques, avec le protège-doigts" },
    ],
    record: {
      number: "G-01",
      measure: "1 à 2 mm × 4 à 5 cm",
      tool: "couteau d'office, mandoline",
      learned: "Hội An, chez Bà Lan, 2024",
    },
    note: {
      title: "Sans planche",
      text: "À Hội An, Bà Lan taillait la papaye dans sa main : elle entaillait la chair de petits coups serrés, puis la rabotait. Je n'ai jamais osé l'imiter.",
      signature: "Hội An, 2024",
    },
    which: "avec une julienne",
    recipes: [
      { id: "som-tam", role: "La papaye verte, en julienne grossière, avant le pilon." },
      { id: "bun-cha", role: "La papaye verte et la carotte des pickles, en lamelles fines." },
    ],
  },
  {
    id: "brunoise",
    slugs: { fr: "brunoise" },
    name: "Brunoise",
    family: "cut",
    sub: "dés de 1 à 2 mm",
    lede: "La julienne recoupée en travers : des dés minuscules qui fondent dans une sauce ou une farce sans jamais se montrer.",
    peek: { tool: "un couteau d'office bien affûté", measure: "dés de 1 à 2 mm" },
    gauge: { shape: "cube", section: [1, 2] },
    names: [
      { name: "mijingiri", lang: "ja", where: "Japon", gloss: "la coupe en miettes" },
      { name: "picado fino", lang: "es", where: "Espagne", gloss: "haché fin" },
    ],
    steps: [
      "Taille d'abord une [[julienne|julienne]] de 1 à 2 mm.",
      "Rassemble les bâtonnets en fagot serré, bien alignés.",
      "Recoupe-les en travers, tous les 1 à 2 mm : chaque coupe donne une rangée de petits dés.",
    ],
    trap: "Hacher en tous sens pour aller plus vite : les dés écrasés rendent leur eau et ne se ressemblent plus. Une brunoise se coupe, elle ne se hache pas.",
    tools: [{ name: "Couteau d'office ou éminceur", note: "la pointe guide, le talon tranche" }],
    record: {
      number: "G-02",
      measure: "dés de 1 à 2 mm",
      tool: "couteau d'office",
      learned: "Lyon, un cours du soir, 2019",
    },
    which: "avec une brunoise",
    recipes: [],
  },
  {
    id: "macedoine",
    slugs: { fr: "macedoine" },
    name: "Macédoine",
    family: "cut",
    sub: "dés de 4 à 5 mm",
    lede: "Des dés de la taille d'un petit pois : assez gros pour garder leur forme à la cuisson, assez petits pour tenir à plusieurs dans une cuillère.",
    peek: { tool: "un couteau d'office ou de chef", measure: "dés de 4 à 5 mm" },
    gauge: { shape: "cube", section: [4, 5] },
    names: [
      { name: "sainome-giri", lang: "ja", where: "Japon", gloss: "la coupe en dés à jouer" },
      { name: "qiē dīng", lang: "zh", where: "Chine", gloss: "couper en dés" },
    ],
    steps: [
      "Taille le légume en tranches de 4 à 5 mm.",
      "Recoupe chaque tranche en bâtonnets de la même largeur.",
      "Recoupe les bâtonnets en travers : des dés réguliers, tous de même côté.",
    ],
    trap: "Garder les chutes avec les dés : les morceaux arrondis cuisent à leur rythme. Mets-les de côté pour un bouillon.",
    tools: [{ name: "Couteau de chef ou d'office" }],
    record: {
      number: "G-03",
      measure: "dés de 4 à 5 mm",
      tool: "couteau de chef",
      learned: "Lyon, un cours du soir, 2019",
    },
    which: "avec une macédoine",
    recipes: [],
  },
  {
    id: "mirepoix",
    slugs: { fr: "mirepoix" },
    name: "Mirepoix",
    family: "cut",
    sub: "dés de 1 à 1,5 cm",
    lede: "Oignon, carotte et céleri en gros dés : la base aromatique d'un fond ou d'un braisé, qu'on ne voit plus à la fin.",
    peek: { tool: "un couteau de chef", measure: "dés de 1 à 1,5 cm, sans chercher la régularité" },
    gauge: { shape: "cube", section: [10, 15] },
    names: [
      { name: "soffritto", lang: "it", where: "Italie", gloss: "le même trio, revenu à l'huile" },
      { name: "holy trinity", lang: "en", where: "Louisiane", gloss: "oignon, céleri et poivron" },
    ],
    steps: [
      "Épluche l'oignon et la carotte, effile le céleri.",
      "Taille-les en dés de 1 à 1,5 cm : plus la cuisson est longue, plus les dés peuvent être gros.",
      "Fais-les suer sans coloration si le fond doit rester clair, rissoler s'il doit être brun.",
    ],
    trap: "Couper trop fin pour une cuisson longue : les dés se défont et troublent le fond.",
    tools: [
      { name: "Couteau de chef", note: "une grande lame dont la pointe ne quitte pas la planche" },
    ],
    record: {
      number: "G-04",
      measure: "dés de 1 à 1,5 cm",
      tool: "couteau de chef",
      learned: "Lyon, un cours du soir, 2019",
    },
    which: "avec une mirepoix",
    recipes: [],
  },
  {
    id: "paysanne",
    slugs: { fr: "paysanne" },
    name: "Paysanne",
    family: "cut",
    sub: "plaquettes de 1 cm, 1 à 2 mm d'épaisseur",
    lede: "De fines plaquettes d'un centimètre de côté : la coupe des soupes de légumes, qui cuisent vite et se mangent à la cuillère.",
    peek: { tool: "un couteau d'office", measure: "1 cm de côté, 1 à 2 mm d'épaisseur" },
    gauge: { shape: "plate", section: 10, thickness: [1, 2] },
    names: [
      { name: "ichō-giri", lang: "ja", where: "Japon", gloss: "la coupe en feuille de ginkgo" },
      { name: "tanzaku-giri", lang: "ja", where: "Japon", gloss: "la coupe en bandelette" },
    ],
    steps: [
      "Taille le légume en bâtonnets de 1 cm de section.",
      "Recoupe chaque bâtonnet en fines plaquettes de 1 à 2 mm.",
      "Pour un légume rond, coupe-le en quatre dans la longueur, puis émince : des quartiers fins.",
    ],
    trap: "Des plaquettes trop épaisses : la soupe cuit plus longtemps et les légumes tendres s'effondrent avant les autres.",
    tools: [{ name: "Couteau d'office" }],
    record: {
      number: "G-05",
      measure: "1 cm × 1 à 2 mm",
      tool: "couteau d'office",
      learned: "Lyon, un cours du soir, 2019",
    },
    which: "avec une paysanne",
    recipes: [],
  },
  {
    id: "roll-cut",
    slugs: { fr: "coupe-roulee-en-biseau" },
    name: "Coupe roulée en biseau",
    family: "cut",
    sub: "gǔn dāo kuài, rangiri",
    subLang: "zh",
    lede: "Un biseau, un quart de tour, un biseau : des morceaux irréguliers aux faces nombreuses, qui cuisent vite et prennent la sauce.",
    peek: {
      tool: "un couteau de chef ou un couperet chinois",
      measure: "morceaux de 2 à 3 cm, biseau à 45°",
    },
    gauge: { shape: "bevel", section: [10, 15], length: [20, 30], angle: 45 },
    names: [
      {
        name: "gǔn dāo kuài",
        lang: "zh",
        where: "Chine",
        gloss: "les morceaux au couteau qui roule",
      },
      { name: "rangiri", lang: "ja", where: "Japon", gloss: "la coupe en désordre" },
    ],
    steps: [
      "Pose le légume en travers de la planche et coupe son extrémité en biseau, la lame à 45°.",
      "Fais-le rouler d'un quart de tour vers toi, sans changer l'angle de la lame.",
      "Coupe à nouveau 2 à 3 cm plus loin : chaque morceau a deux faces obliques qui se croisent.",
      "Continue jusqu'au bout, toujours du même quart de tour.",
    ],
    trap: "Changer d'angle en cours de route : les morceaux n'ont plus la même taille, ni la même cuisson.",
    tools: [
      {
        name: "Couteau de chef ou couperet chinois",
        note: "le couperet a la largeur qu'il faut pour ramasser les morceaux",
      },
    ],
    record: {
      number: "G-06",
      measure: "2 à 3 cm, biseau à 45°",
      tool: "couperet chinois",
      learned: "Chengdu, un marché de nuit, 2023",
    },
    note: {
      title: "Le couperet",
      text: "À Chengdu, le cuisinier coupait les carottes sans regarder, en roulant le légume de la paume. Le couperet faisait tout : couper, écraser l'ail, ramasser.",
      signature: "Chengdu, 2023",
    },
    which: "avec une coupe roulée",
    recipes: [],
  },
  {
    id: "mince",
    slugs: { fr: "ciseler" },
    name: "Ciseler",
    family: "cut",
    sub: "l'oignon, l'échalote, les herbes",
    lede: "Tailler un oignon ou une échalote en tout petits dés sans l'écraser, ou des herbes en fines lanières sans les meurtrir.",
    peek: { tool: "un couteau d'office bien affûté", measure: "dés de 2 à 3 mm" },
    sketch: {
      alt: "Croquis : une demi-échalote entaillée en peigne, la lame qui tranche en travers",
    },
    names: [
      { name: "mijingiri", lang: "ja", where: "Japon", gloss: "la coupe en miettes" },
      { name: "picar", lang: "es", where: "Espagne", gloss: "hacher" },
    ],
    steps: [
      "Coupe l'échalote en deux dans la hauteur, pose-la à plat et garde la racine : c'est elle qui tient les couches.",
      "Entaille-la dans la longueur tous les 2 à 3 mm, sans aller jusqu'à la racine.",
      "Fais deux ou trois entailles à l'horizontale, la main à plat dessus.",
      "Tranche en travers : les petits dés tombent tout seuls.",
      "Pour des herbes, roule les feuilles en cigare et tranche finement.",
    ],
    trap: "Une lame émoussée : elle écrase au lieu de trancher, l'échalote pleure son jus et devient âcre.",
    tools: [{ name: "Couteau d'office", note: "affûté de frais, c'est tout le geste" }],
    record: {
      number: "G-07",
      measure: "dés de 2 à 3 mm",
      tool: "couteau d'office",
      learned: "Lyon, un cours du soir, 2019",
    },
    which: "où l'on cisèle",
    recipes: [
      { id: "larb-kai", role: "La menthe et la coriandre, ciselées au dernier moment." },
      { id: "moussaka", role: "L'oignon de la sauce à la viande, en tout petits dés." },
    ],
  },
  {
    id: "slice-thin",
    slugs: { fr: "emincer" },
    name: "Émincer",
    family: "cut",
    sub: "en tranches fines et régulières",
    lede: "Des tranches fines et toutes de la même épaisseur : la coupe la plus courante, et celle qui pardonne le moins.",
    peek: { tool: "un couteau d'office, une mandoline", measure: "tranches de 2 à 3 mm" },
    sketch: {
      alt: "Croquis : une ciboule émincée en biais, la main en griffe qui guide la lame",
    },
    names: [
      { name: "usugiri", lang: "ja", where: "Japon", gloss: "la coupe fine" },
      { name: "thái lát", lang: "vi", where: "Việt Nam", gloss: "trancher en lamelles" },
      { name: "qiē piàn", lang: "zh", where: "Chine", gloss: "couper en tranches" },
    ],
    steps: [
      "Pose le légume à plat ; s'il roule, retire une fine tranche pour lui faire une assise.",
      "Replie le bout des doigts en griffe : la lame glisse contre les phalanges, jamais contre les ongles.",
      "Avance la main de 2 à 3 mm à chaque coupe, d'un mouvement régulier.",
    ],
    trap: "Regarder le couteau plutôt que la main qui guide : c'est elle qui fait l'épaisseur.",
    tools: [
      { name: "Couteau d'office ou éminceur" },
      { name: "Mandoline", note: "pour des tranches très fines et toutes pareilles" },
    ],
    record: {
      number: "G-08",
      measure: "2 à 3 mm",
      tool: "couteau d'office",
      learned: "Hà Nội, rue Bát Đàn, 2026",
    },
    which: "où l'on émince",
    recipes: [
      { id: "pho-bo", role: "La ciboule, émincée en biais, sur le bouillon." },
      { id: "ceviche", role: "L'oignon rouge, en lamelles très fines." },
      { id: "larb-kai", role: "Les échalotes, émincées finement." },
    ],
  },
  {
    id: "slice-against-grain",
    slugs: { fr: "trancher-contre-le-fil" },
    name: "Trancher contre le fil",
    family: "cut",
    sub: "le bœuf cru du bò tái",
    lede: "Couper la viande en travers de ses fibres : des tranches qui fondent sous la dent au lieu de résister.",
    peek: {
      tool: "un couteau de chef bien affûté",
      measure: "1 à 2 mm, la lame en travers des fibres",
    },
    sketch: {
      alt: "Croquis : une pièce de bœuf, les fibres en lignes, la lame posée en travers",
    },
    names: [
      {
        name: "thái ngang thớ",
        lang: "vi",
        where: "Việt Nam",
        gloss: "trancher en travers de la fibre",
      },
      { name: "contra la fibra", lang: "es", where: "Espagne", gloss: "contre la fibre" },
    ],
    steps: [
      "Repère le sens des fibres : de fines lignes parallèles à la surface de la viande.",
      "Pour du bœuf cru, mets la pièce vingt minutes au congélateur : elle se raffermit et se tranche plus fin.",
      "Pose la lame perpendiculaire aux fibres et tranche d'un seul mouvement, sans scier, à 1 ou 2 mm.",
    ],
    trap: "Trancher dans le sens des fibres : chaque tranche garde des fils entiers, et le bouillon le plus brûlant n'y changera rien.",
    tools: [
      {
        name: "Couteau de chef ou couteau à trancher",
        note: "long et affûté, pour couper d'un trait",
      },
    ],
    record: {
      number: "G-09",
      measure: "1 à 2 mm",
      tool: "couteau à trancher",
      learned: "Hà Nội, rue Bát Đàn, 2026",
    },
    which: "où l'on tranche contre le fil",
    recipes: [
      { id: "pho-bo", role: "Le gîte de bœuf cru du bò tái, que le bouillon saisit dans le bol." },
    ],
  },

  /* ----- Cuire ----- */
  {
    id: "dry-toast",
    slugs: { fr: "griller-a-sec" },
    name: "Griller à sec",
    family: "cook",
    sub: "épices, oignon, gingembre",
    lede: "Dans une poêle sans matière grasse, jusqu'à ce que ça embaume ou noircisse par endroits : le grillé donne aux plats leur profondeur.",
    peek: {
      tool: "une poêle épaisse, sans matière grasse",
      measure: "jusqu'à ce que ça embaume, noirci par endroits",
    },
    sketch: {
      alt: "Croquis : une poêle en fonte, l'oignon et le gingembre coupés en deux, face contre le fond",
    },
    names: [
      {
        name: "tatemar",
        lang: "es",
        where: "Mexique",
        gloss: "griller jusqu'à noircir, sur le comal",
      },
      { name: "rang", lang: "vi", where: "Việt Nam", gloss: "torréfier à sec" },
      { name: "khua", lang: "th", where: "Thaïlande, Laos", gloss: "torréfier, d'où le khao khua" },
    ],
    steps: [
      "Fais chauffer la poêle à vide, à feu moyen, sans huile.",
      "Pour des épices, verse-les et remue sans arrêt : une à deux minutes, jusqu'à ce qu'elles embaument.",
      "Pour l'oignon et le gingembre du phở, pose-les coupés en deux, face contre le fond, et laisse-les noircir sans y toucher.",
      "Sors-les aussitôt de la poêle : elle continue de cuire.",
    ],
    trap: "Partir faire autre chose : entre grillé et brûlé, il y a trente secondes. Une épice brûlée donne son amertume à tout le plat.",
    tools: [
      {
        name: "Poêle en fonte",
        note: "épaisse, elle répartit la chaleur ; à défaut, la flamme du gaz pour l'oignon",
      },
    ],
    record: {
      number: "G-10",
      measure: "1 à 2 min pour une épice",
      tool: "poêle en fonte",
      learned: "Puebla, un comal du marché, 2025",
    },
    note: {
      title: "Le comal",
      text: "À Puebla, les piments séchés passent sur le comal le temps de cloquer, retournés du bout des doigts. Une seconde de trop et toute la casserole est amère, m'a-t-on dit en riant.",
      signature: "Puebla, 2025",
    },
    which: "où l'on grille à sec",
    recipes: [
      { id: "pho-bo", role: "L'oignon et le gingembre, noircis avant d'entrer dans le bouillon." },
      { id: "larb-kai", role: "Le riz gluant, grillé à sec puis pilé : le khao khua." },
      {
        id: "mole-poblano",
        role: "Les piments séchés et les graines, grillés avant d'être broyés.",
      },
    ],
  },
  {
    id: "simmer",
    slugs: { fr: "fremir" },
    name: "Frémir",
    family: "cook",
    sub: "de petites bulles, jamais l'ébullition",
    lede: "Quelques bulles qui montent sans se bousculer : la viande cuit sans durcir et le bouillon reste clair.",
    peek: { tool: "une marmite à fond épais", measure: "85 à 95 °C, quelques bulles en surface" },
    sketch: { alt: "Croquis : une marmite vue de côté, quelques bulles qui montent du fond" },
    names: [
      { name: "ninh", lang: "vi", where: "Việt Nam", gloss: "mijoter longtemps, les os surtout" },
      { name: "torobi", lang: "ja", where: "Japon", gloss: "le feu le plus doux" },
    ],
    steps: [
      "Porte le liquide à ébullition, puis baisse aussitôt le feu.",
      "Cherche le réglage où quelques bulles montent, une à une, sans que la surface ne bouge.",
      "Couvre à moitié s'il le faut, et vérifie de temps en temps : le feu dérive.",
    ],
    trap: "Laisser bouillir : la viande se rétracte et durcit, la graisse se mêle au liquide et le bouillon devient trouble.",
    tools: [
      { name: "Marmite à fond épais", note: "elle garde une chaleur égale pendant des heures" },
    ],
    record: {
      number: "G-11",
      measure: "85 à 95 °C",
      tool: "marmite à fond épais",
      learned: "Hà Nội, rue Bát Đàn, 2026",
    },
    which: "qui frémissent",
    recipes: [
      { id: "pho-bo", role: "Trois heures de frémissement pour le bouillon, pas une ébullition." },
      {
        id: "mrouzia-tagine",
        role: "L'agneau, à feu très doux, jusqu'à se défaire à la fourchette.",
      },
      { id: "mole-poblano", role: "La dinde, mijotée doucement dans la sauce." },
    ],
  },
  {
    id: "skim",
    slugs: { fr: "ecumer" },
    name: "Écumer",
    family: "cook",
    sub: "la mousse grise d'un bouillon",
    lede: "Retirer la mousse grise qui monte d'un bouillon. C'est elle qui le troublerait.",
    peek: {
      tool: "une écumoire et un bol d'eau froide",
      measure: "les 20 premières minutes, puis de temps en temps",
    },
    sketch: { alt: "Croquis : une écumoire passée à plat sous la surface du bouillon" },
    names: [
      { name: "hớt bọt", lang: "vi", where: "Việt Nam", gloss: "enlever la mousse" },
      { name: "aku-tori", lang: "ja", where: "Japon", gloss: "retirer l'amertume" },
    ],
    steps: [
      "Porte doucement à frémissement : l'écume se forme mieux quand l'eau monte en température sans bouillir d'un coup.",
      "Passe l'écumoire à plat sous la surface, d'un bord vers le centre, sans remuer le fond.",
      "Trempe l'écumoire dans le bol d'eau froide entre deux passages.",
      "Continue tant qu'il en remonte. Ensuite, un passage de temps en temps suffit.",
    ],
    trap: "Laisser bouillir : l'écume se brise en particules qui restent en suspension, et aucun passage ne les rattrape.",
    tools: [
      { name: "Écumoire", note: "ou une louche, tenue presque à plat" },
      { name: "Un bol d'eau froide", note: "pour rincer l'écumoire" },
    ],
    record: {
      number: "G-12",
      measure: "les 20 premières minutes",
      tool: "écumoire, bol d'eau froide",
      learned: "Hà Nội, rue Bát Đàn, 2026",
    },
    note: {
      title: "Rue Bát Đàn",
      text: "Le cuisinier écumait sans regarder, en parlant au client. Le bouillon était clair comme un thé.",
      signature: "Hà Nội, 2026",
    },
    which: "où l'on écume",
    recipes: [{ id: "pho-bo", role: "Un bouillon de phở se juge à sa clarté." }],
  },
  {
    id: "blanch",
    slugs: { fr: "blanchir" },
    name: "Blanchir",
    family: "cook",
    sub: "le trụng des nouilles, 30 secondes",
    lede: "Un bref passage dans l'eau bouillante, puis on égoutte : la nouille se réchauffe sans cuire davantage, le légume garde sa couleur.",
    peek: {
      tool: "un panier à nouilles, une casserole d'eau bouillante",
      measure: "10 à 30 secondes pour des nouilles fraîches",
    },
    sketch: {
      alt: "Croquis : un panier à long manche plongé dans une casserole d'eau qui bout",
    },
    names: [
      { name: "trụng", lang: "vi", where: "Việt Nam", gloss: "passer à l'eau bouillante" },
      { name: "chāo", lang: "zh", where: "Chine", gloss: "blanchir" },
      {
        name: "shimofuri",
        lang: "ja",
        where: "Japon",
        gloss: "givrer : blanchir une viande jusqu'à ce qu'elle pâlisse",
      },
    ],
    steps: [
      "Porte une grande casserole d'eau à gros bouillons : elle ne doit pas retomber quand l'aliment y entre.",
      "Plonge une portion à la fois dans le [[noodle-basket|panier]], 10 à 30 secondes pour des nouilles fraîches.",
      "Secoue, égoutte, et sers aussitôt. Pour un légume, plonge-le ensuite dans l'eau glacée pour fixer sa couleur.",
    ],
    trap: "Tout plonger d'un coup : l'eau cesse de bouillir, les nouilles collent et cuisent au lieu de se réchauffer.",
    tools: [
      {
        ref: "noodle-basket",
        name: "Vợt trụng, le panier à nouilles",
        note: "une portion à la fois, retirée d'un geste",
      },
      { name: "Grande casserole" },
    ],
    record: {
      number: "G-13",
      measure: "10 à 30 s",
      tool: "vợt trụng",
      learned: "Hà Nội, rue Bát Đàn, 2026",
    },
    which: "où l'on blanchit",
    recipes: [{ id: "pho-bo", role: "Les bánh phở, trente secondes, une portion à la fois." }],
  },
  {
    id: "cure-citrus",
    slugs: { fr: "cuire-au-citron" },
    name: "« Cuire » au citron",
    family: "cook",
    sub: "le poisson cru du ceviche",
    lede: "L'acide du citron vert raffermit la chair du poisson et la rend opaque, comme le ferait la chaleur, sans aucun feu.",
    peek: {
      tool: "un bol en verre ou en inox, un presse-agrumes",
      measure: "2 à 5 minutes pour un ceviche à la liménienne",
    },
    sketch: {
      alt: "Croquis : des dés de poisson blanc dans un bol, le jus de citron vert versé dessus",
    },
    names: [
      {
        name: "kinilaw",
        lang: "tl",
        where: "Philippines",
        gloss: "le poisson cru au vinaigre ou au citron",
      },
      { name: "i'a ota", lang: "ty", where: "Tahiti", gloss: "le poisson cru" },
    ],
    steps: [
      "Taille un poisson blanc très frais en dés de 2 cm et sale-le.",
      "Presse les citrons verts au dernier moment, sans insister : la fin de la pression amène l'amertume de la peau.",
      "Verse le jus sur le poisson, mélange, et compte 2 à 5 minutes : l'extérieur blanchit, le cœur reste nacré.",
      "Sers aussitôt.",
    ],
    trap: "Laisser mariner une heure : le poisson devient ferme et farineux. Le ceviche liménien se mange presque à la minute.",
    tools: [
      { name: "Bol en verre ou en inox", note: "jamais en aluminium, que l'acide attaque" },
      { name: "Presse-agrumes à main" },
    ],
    record: {
      number: "G-14",
      measure: "2 à 5 min",
      tool: "bol en verre",
      learned: "Lima, le marché de Surquillo, 2025",
    },
    note: {
      title: "À la minute",
      text: "À Surquillo, la cevichera pressait ses citrons devant moi, quatre coups de poignet par moitié, pas un de plus. Le poisson n'a pas attendu deux minutes dans le jus.",
      signature: "Lima, 2025",
    },
    which: "« cuites » au citron",
    recipes: [
      { id: "ceviche", role: "Le poisson cru, saisi par le citron vert et la leche de tigre." },
    ],
  },

  /* ----- Lier et émulsionner ----- */
  {
    id: "emulsify",
    slugs: { fr: "monter-une-emulsion" },
    name: "Monter une émulsion",
    family: "bind",
    sub: "l'huile dans le jaune, goutte à goutte",
    lede: "Disperser une matière grasse dans un liquide en gouttelettes si fines qu'elles ne se séparent plus : une mayonnaise, un toum.",
    peek: { tool: "un fouet et un bol stable", measure: "l'huile goutte à goutte, puis en filet" },
    sketch: { alt: "Croquis : un bol calé sur un torchon roulé, le fouet, le filet d'huile" },
    names: [
      { name: "allioli", lang: "ca", where: "Catalogne", gloss: "ail et huile" },
      { name: "toum", lang: "ar", where: "Liban", gloss: "l'ail monté à l'huile, sans œuf" },
    ],
    steps: [
      "Sors les ingrédients à l'avance : un jaune et une huile à la même température prennent mieux.",
      "Cale le bol sur un torchon roulé et fouette le jaune avec la moutarde.",
      "Verse l'huile goutte à goutte en fouettant sans arrêt, jusqu'à ce que ça épaississe.",
      "Ensuite seulement, passe à un mince filet.",
    ],
    trap: "Verser trop vite au début : l'huile ne trouve plus où se loger et l'émulsion tranche. Pour la rattraper, repars d'un jaune neuf et verse-y la sauce ratée, goutte à goutte.",
    tools: [
      { name: "Fouet" },
      {
        name: "Bol à fond rond",
        note: "calé sur un torchon roulé, pour garder les deux mains libres",
      },
    ],
    record: {
      number: "G-15",
      measure: "goutte à goutte, puis en filet",
      tool: "fouet",
      learned: "Beyrouth, un snack de Hamra, 2024",
    },
    note: {
      title: "Sans œuf",
      text: "À Hamra, le toum se montait au mixeur, l'ail seul, l'huile en filet et un trait de citron de temps en temps. Blanc et ferme comme une crème fouettée.",
      signature: "Beyrouth, 2024",
    },
    which: "montées en émulsion",
    recipes: [],
  },

  /* ----- Piler et broyer ----- */
  {
    id: "pound",
    slugs: { fr: "piler-au-mortier" },
    name: "Piler au mortier",
    family: "pound",
    sub: "au krok, au molcajete",
    lede: "Écraser plutôt que hacher : le pilon déchire les fibres et libère les huiles, ce qu'aucune lame ne fait.",
    peek: {
      tool: "un mortier : krok, molcajete ou marbre",
      measure: "peu à la fois, le dur avant le tendre",
    },
    sketch: {
      alt: "Croquis : un pilon qui tombe droit dans un mortier, puis tourne contre la paroi",
    },
    names: [
      { name: "tam", lang: "th", where: "Thaïlande", gloss: "piler, d'où le som tam" },
      { name: "giã", lang: "vi", where: "Việt Nam", gloss: "piler" },
      { name: "martajar", lang: "es", where: "Mexique", gloss: "concasser grossièrement" },
    ],
    steps: [
      "Commence par ce qui est dur et sec, graines, ail, piment, avec une pincée de gros sel qui sert d'abrasif.",
      "Pile d'un mouvement vertical, puis écrase en tournant contre la paroi.",
      "Ajoute le tendre ensuite, herbes ou tomate, et les liquides à la fin.",
      "Pour le som tam, pile à peine dans le [[krok|krok]] : on meurtrit la papaye, on ne la réduit pas.",
    ],
    trap: "Tout mettre d'un coup : les graines roulent sous les feuilles, et les feuilles virent au jus avant que les graines soient brisées.",
    tools: [
      { ref: "krok", name: "Krok", note: "terre cuite et pilon de bois, pour meurtrir" },
      { ref: "molcajete", name: "Molcajete", note: "pierre volcanique, pour broyer" },
      { name: "Mortier en marbre", note: "le plus courant en France, pour les pâtes fines" },
    ],
    record: {
      number: "G-16",
      measure: "peu à la fois, le dur d'abord",
      tool: "krok, molcajete",
      learned: "Vientiane, marché Khua Din, 2024",
    },
    note: {
      title: "Le bruit du marché",
      text: "À Khua Din, on reconnaît l'allée du som tam au bruit : un toc-toc de bois sur la terre cuite, de partout à la fois.",
      signature: "Vientiane, 2024",
    },
    which: "pilées au mortier",
    recipes: [
      { id: "som-tam", role: "Le pilon meurtrit la papaye et la sauce ensemble." },
      { id: "larb-kai", role: "Le riz gluant grillé, pilé en poudre grossière." },
      { id: "mole-poblano", role: "Les piments et les épices, broyés avant la cuisson." },
    ],
  },

  /* ----- Fermenter et conserver ----- */
  {
    id: "macerate",
    slugs: { fr: "faire-macerer" },
    name: "Faire macérer",
    family: "keep",
    sub: "l'ail et le piment du dấm tỏi",
    lede: "Laisser un aliment reposer dans un liquide qui le parfume et le garde : du vinaigre, du sel, de l'alcool. Le temps fait le reste.",
    peek: {
      tool: "un bocal en verre propre",
      measure: "trois jours au moins, à l'abri de la lumière",
    },
    sketch: {
      alt: "Croquis : un bocal de vinaigre, les gousses d'ail et les rondelles de piment qui flottent",
    },
    names: [
      { name: "ngâm", lang: "vi", where: "Việt Nam", gloss: "faire tremper" },
      { name: "tsukeru", lang: "ja", where: "Japon", gloss: "faire mariner, confire" },
    ],
    steps: [
      "Ébouillante le bocal et son couvercle, laisse-les sécher à l'air.",
      "Mets-y l'aliment : pour un [[garlic-vinegar|dấm tỏi]], l'ail pelé et le piment en rondelles.",
      "Couvre entièrement de liquide : rien ne doit dépasser.",
      "Ferme et oublie trois jours au moins, à l'abri de la lumière.",
    ],
    trap: "Laisser dépasser un morceau : à l'air, c'est lui qui moisit le premier, et tout le bocal avec.",
    tools: [
      { name: "Bocal en verre à couvercle", note: "jamais de métal nu au contact du vinaigre" },
    ],
    record: {
      number: "G-17",
      measure: "trois jours au moins",
      tool: "bocal en verre",
      learned: "Hà Nội, rue Bát Đàn, 2026",
    },
    which: "où l'on fait macérer",
    recipes: [{ id: "dam-toi", role: "L'ail et le piment, trois jours dans le vinaigre de riz." }],
  },
];

/** What each recipe asks you to do, in the order it asks — the « Les gestes » block. */
export const recipeTechniques: Record<string, string[]> = {
  "pho-bo": ["dry-toast", "simmer", "skim", "blanch", "slice-against-grain", "slice-thin"],
};
