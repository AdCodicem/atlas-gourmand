import type { Lang, MapArea, RangeMapFrame } from "@atlas-gourmand/ui";
import type {
  EncyclopediaDrawing,
  EncyclopediaMention,
  EncyclopediaName,
  EncyclopediaNote,
  EncyclopediaOffer,
} from "../encyclopediaData";
import stickyRiceSteamerSketch from "../../assets/sketches/sticky-rice-steamer.jpg";
import molcajeteSketch from "../../assets/sketches/molcajete.jpg";
import tagineSketch from "../../assets/sketches/tagine.jpg";
import krokSketch from "../../assets/sketches/krok.jpg";
import couscoussierSketch from "../../assets/sketches/couscoussier.jpg";
import noodleBasketSketch from "../../assets/sketches/noodle-basket.jpg";

/** One sheet of the encyclopedia's utensil side. */
export interface UtensilSheet {
  id: string;
  slugs: Record<Lang, string>;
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

export const utensilSheets: UtensilSheet[] = [
  {
    id: "sticky-rice-steamer",
    slugs: { fr: "huad", en: "huad" },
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
    slugs: { fr: "molcajete", en: "molcajete" },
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
    slugs: { fr: "tajine", en: "tagine" },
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
    slugs: { fr: "krok", en: "krok" },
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
    slugs: { fr: "couscoussier", en: "couscoussier" },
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
    slugs: { fr: "vot-trung", en: "vot-trung" },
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
