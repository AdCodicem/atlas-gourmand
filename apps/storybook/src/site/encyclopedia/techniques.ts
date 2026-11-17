import type { CutGaugeProps, Lang } from "@atlas-gourmand/ui";
import type {
  EncyclopediaDrawing,
  EncyclopediaMention,
  EncyclopediaName,
  EncyclopediaNote,
} from "../encyclopediaData";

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
  slugs: Record<Lang, string>;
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
    slugs: { fr: "julienne", en: "julienne" },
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
    slugs: { fr: "brunoise", en: "brunoise" },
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
    slugs: { fr: "macedoine", en: "macedoine" },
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
    slugs: { fr: "mirepoix", en: "mirepoix" },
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
    slugs: { fr: "paysanne", en: "paysanne" },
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
    slugs: { fr: "coupe-roulee-en-biseau", en: "roll-cut" },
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
    slugs: { fr: "ciseler", en: "mince" },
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
    slugs: { fr: "emincer", en: "slice-thin" },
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
    slugs: { fr: "trancher-contre-le-fil", en: "slice-against-the-grain" },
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
    slugs: { fr: "griller-a-sec", en: "dry-toast" },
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
    slugs: { fr: "fremir", en: "simmer" },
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
    slugs: { fr: "ecumer", en: "skim" },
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
    slugs: { fr: "blanchir", en: "blanch" },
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
    slugs: { fr: "cuire-au-citron", en: "cure-in-citrus" },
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
    slugs: { fr: "monter-une-emulsion", en: "emulsify" },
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
    slugs: { fr: "piler-au-mortier", en: "pound-in-a-mortar" },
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
    slugs: { fr: "faire-macerer", en: "macerate" },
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
