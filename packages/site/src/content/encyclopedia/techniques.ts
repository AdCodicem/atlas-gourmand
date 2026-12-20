import type { CutGaugeProps, Lang } from "@atlas-gourmand/ui";
import type {
  EncyclopediaDrawing,
  EncyclopediaMention,
  EncyclopediaName,
  EncyclopediaNote,
} from "../encyclopediaData";
import { responsiveImage } from "../responsiveImage";

/* ===== Gestures — « Gestes », the techniques the recipes call for ==========
   A sheet per gesture: a cut, a way of cooking, of binding, of pounding, of
   keeping. A cut is drawn by its `CutGauge`, life size; the rest by a sketch of
   the hand at work (the striped placeholder until one exists). Gestures never
   enter the shopping list. */

/** What a gesture does — the tab's sections, in this order. */
export type TechniqueFamily = "cut" | "cook" | "bind" | "pound" | "keep";

/** The families in the order of the tab's sections — their labels are words. */
export const techniqueFamilyStructures: readonly TechniqueFamily[] = [
  "cut",
  "cook",
  "bind",
  "pound",
  "keep",
];

/** A tool a gesture needs — a utensil of the encyclopedia when it has a `ref`. */
export interface TechniqueTool {
  /** Utensil id when the encyclopedia has a sheet on it */
  ref?: string;
  name: string;
  /** What to know about it for this gesture */
  note?: string;
}

/** One sheet of the encyclopedia's gesture side, as a screen reads it: its structure dressed in one language's words. */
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
  /** The gesture, step by step — in the infinitive, one action a step; may cite a sheet as « [[ref|texte]] » */
  steps: string[];
  /** « Le piège » — the common mistake and how to avoid it */
  trap: string;
  tools: TechniqueTool[];
  /** The bristol card: the gesture's number, its measure and its tool */
  record: { number: string; measure: string; tool: string };
  note?: EncyclopediaNote;
  /** What the see-all link says after « Voir les N recettes » (« avec une julienne ») */
  which: string;
  /** Ordered from indispensable to incidental — three at most are shown */
  recipes: EncyclopediaMention[];
}

/**
 * A gesture sheet without its words — the same in every language. The words are in each
 * language's text module (`content/<lang>/techniqueSheets.ts`, typed by `TechniqueSheetText`).
 */
export interface TechniqueSheetStructure {
  id: string;
  slugs: Record<Lang, string>;
  family: TechniqueFamily;
  subLang?: string;
  gauge?: TechniqueSheet["gauge"];
  /** The sketch's image, once one exists — its alt is words */
  sketch?: Pick<EncyclopediaDrawing, "src">;
  /** Each name as its own language writes it — its `where` and `gloss` are words */
  names: Array<Pick<EncyclopediaName, "name" | "lang">>;
  /** One entry per tool, in order: `{ ref }` when the encyclopedia has a sheet on it, `{}` otherwise */
  tools: Array<Pick<TechniqueTool, "ref">>;
  record: Pick<TechniqueSheet["record"], "number">;
  /** The recipes cited, from indispensable to incidental — each one's role is words */
  recipes: Array<Pick<EncyclopediaMention, "id">>;
}

export const techniqueSheetStructures: TechniqueSheetStructure[] = [
  /* ----- cut ----- */
  {
    id: "julienne",
    slugs: { fr: "julienne", en: "julienne" },
    family: "cut",
    gauge: { shape: "stick", section: [1, 2], length: [40, 50] },
    names: [
      { name: "qiē sī", lang: "zh" },
      { name: "sengiri", lang: "ja" },
      { name: "thái sợi", lang: "vi" },
    ],
    tools: [{}, {}],
    record: { number: "G-01" },
    recipes: [{ id: "som-tam" }, { id: "bun-cha" }],
  },
  {
    id: "brunoise",
    slugs: { fr: "brunoise", en: "brunoise" },
    family: "cut",
    gauge: { shape: "cube", section: [1, 2] },
    names: [
      { name: "mijingiri", lang: "ja" },
      { name: "picado fino", lang: "es" },
    ],
    tools: [{}],
    record: { number: "G-02" },
    recipes: [],
  },
  {
    id: "macedoine",
    slugs: { fr: "macedoine", en: "macedoine" },
    family: "cut",
    gauge: { shape: "cube", section: [4, 5] },
    names: [
      { name: "sainome-giri", lang: "ja" },
      { name: "qiē dīng", lang: "zh" },
    ],
    tools: [{}],
    record: { number: "G-03" },
    recipes: [],
  },
  {
    id: "mirepoix",
    slugs: { fr: "mirepoix", en: "mirepoix" },
    family: "cut",
    gauge: { shape: "cube", section: [10, 15] },
    names: [
      { name: "soffritto", lang: "it" },
      { name: "holy trinity", lang: "en" },
    ],
    tools: [{}],
    record: { number: "G-04" },
    recipes: [],
  },
  {
    id: "paysanne",
    slugs: { fr: "paysanne", en: "paysanne" },
    family: "cut",
    gauge: { shape: "plate", section: 10, thickness: [1, 2] },
    names: [
      { name: "ichō-giri", lang: "ja" },
      { name: "tanzaku-giri", lang: "ja" },
    ],
    tools: [{}],
    record: { number: "G-05" },
    recipes: [],
  },
  {
    id: "roll-cut",
    slugs: { fr: "coupe-roulee-en-biseau", en: "roll-cut" },
    family: "cut",
    subLang: "zh",
    gauge: { shape: "bevel", section: [10, 15], length: [20, 30], angle: 45 },
    names: [
      { name: "gǔn dāo kuài", lang: "zh" },
      { name: "rangiri", lang: "ja" },
    ],
    tools: [{}],
    record: { number: "G-06" },
    recipes: [],
  },
  {
    id: "mince",
    slugs: { fr: "ciseler", en: "mince" },
    family: "cut",
    sketch: { src: responsiveImage("sketches/gestures/mince.jpg", 1600, 1600) },
    names: [
      { name: "mijingiri", lang: "ja" },
      { name: "picar", lang: "es" },
    ],
    tools: [{}],
    record: { number: "G-07" },
    recipes: [
      { id: "laab-moo" },
      { id: "laab-kai" },
      { id: "laab-ped" },
      { id: "laab-pa" },
      { id: "laab-tao-hu" },
      { id: "laab-ngua" },
      { id: "moussaka" },
    ],
  },
  {
    id: "slice-thin",
    slugs: { fr: "emincer", en: "slice-thin" },
    family: "cut",
    sketch: { src: responsiveImage("sketches/gestures/slice-thin.jpg", 1600, 1600) },
    names: [
      { name: "usugiri", lang: "ja" },
      { name: "thái lát", lang: "vi" },
      { name: "qiē piàn", lang: "zh" },
    ],
    tools: [{}, {}],
    record: { number: "G-08" },
    recipes: [
      { id: "pho-bo" },
      { id: "ceviche" },
      { id: "laab-moo" },
      { id: "laab-kai" },
      { id: "laab-ped" },
      { id: "laab-pa" },
      { id: "laab-tao-hu" },
      { id: "laab-ngua" },
    ],
  },
  {
    id: "slice-against-grain",
    slugs: { fr: "trancher-contre-le-fil", en: "slice-against-the-grain" },
    family: "cut",
    sketch: { src: responsiveImage("sketches/gestures/slice-against-grain.jpg", 1600, 1600) },
    names: [
      { name: "thái ngang thớ", lang: "vi" },
      { name: "contra la fibra", lang: "es" },
    ],
    tools: [{}],
    record: { number: "G-09" },
    recipes: [{ id: "pho-bo" }],
  },
  {
    id: "hand-chop",
    slugs: { fr: "hacher-au-couteau", en: "hand-chop" },
    family: "cut",
    sketch: { src: responsiveImage("sketches/gestures/hand-chop.jpg", 1600, 1600) },
    names: [
      { name: "fak", lang: "lo" },
      { name: "sap", lang: "th" },
      { name: "băm", lang: "vi" },
    ],
    tools: [{}, {}],
    record: { number: "G-19" },
    recipes: [
      { id: "laab-moo" },
      { id: "laab-kai" },
      { id: "laab-ped" },
      { id: "laab-pa" },
      { id: "laab-tao-hu" },
      { id: "laab-ngua" },
    ],
  },
  /* ----- cook ----- */
  {
    id: "dry-toast",
    slugs: { fr: "griller-a-sec", en: "dry-toast" },
    family: "cook",
    sketch: { src: responsiveImage("sketches/gestures/dry-toast.jpg", 1600, 1600) },
    names: [
      { name: "tatemar", lang: "es" },
      { name: "rang", lang: "vi" },
      { name: "khua", lang: "th" },
    ],
    tools: [{}],
    record: { number: "G-10" },
    recipes: [
      { id: "pho-bo" },
      { id: "laab-moo" },
      { id: "laab-kai" },
      { id: "laab-ped" },
      { id: "laab-pa" },
      { id: "laab-tao-hu" },
      { id: "laab-ngua" },
      { id: "mole-poblano" },
    ],
  },
  {
    id: "simmer",
    slugs: { fr: "fremir", en: "simmer" },
    family: "cook",
    sketch: { src: responsiveImage("sketches/gestures/simmer.jpg", 1600, 1600) },
    names: [
      { name: "ninh", lang: "vi" },
      { name: "torobi", lang: "ja" },
    ],
    tools: [{}],
    record: { number: "G-11" },
    recipes: [
      { id: "pho-bo" },
      { id: "mrouzia-tagine" },
      { id: "mole-poblano" },
      { id: "laab-kai" },
      { id: "laab-pa" },
    ],
  },
  {
    id: "skim",
    slugs: { fr: "ecumer", en: "skim" },
    family: "cook",
    sketch: { src: responsiveImage("sketches/gestures/skim.jpg", 1600, 1600) },
    names: [
      { name: "hớt bọt", lang: "vi" },
      { name: "aku-tori", lang: "ja" },
    ],
    tools: [{}, {}],
    record: { number: "G-12" },
    recipes: [{ id: "pho-bo" }, { id: "laab-kai" }, { id: "laab-pa" }],
  },
  {
    id: "blanch",
    slugs: { fr: "blanchir", en: "blanch" },
    family: "cook",
    sketch: { src: responsiveImage("sketches/gestures/blanch.jpg", 1600, 1600) },
    names: [
      { name: "trụng", lang: "vi" },
      { name: "chāo", lang: "zh" },
      { name: "shimofuri", lang: "ja" },
    ],
    tools: [{ ref: "noodle-basket" }, {}],
    record: { number: "G-13" },
    recipes: [{ id: "pho-bo" }],
  },
  {
    id: "cure-citrus",
    slugs: { fr: "cuire-au-citron", en: "cure-in-citrus" },
    family: "cook",
    sketch: { src: responsiveImage("sketches/gestures/cure-citrus.jpg", 1600, 1600) },
    names: [
      { name: "kinilaw", lang: "tl" },
      { name: "i'a ota", lang: "ty" },
    ],
    tools: [{}, {}],
    record: { number: "G-14" },
    recipes: [{ id: "ceviche" }],
  },
  /* ----- bind ----- */
  {
    id: "emulsify",
    slugs: { fr: "monter-une-emulsion", en: "emulsify" },
    family: "bind",
    sketch: { src: responsiveImage("sketches/gestures/emulsify.jpg", 1600, 1600) },
    names: [
      { name: "allioli", lang: "ca" },
      { name: "toum", lang: "ar" },
    ],
    tools: [{}, {}],
    record: { number: "G-15" },
    recipes: [],
  },
  {
    id: "scald-starch",
    slugs: { fr: "echauder-une-fecule", en: "scald-starch" },
    family: "bind",
    sketch: { src: responsiveImage("sketches/gestures/scald-starch.jpg", 1600, 1600) },
    names: [
      { name: "escaldar", lang: "pt-BR" },
      { name: "yudane", lang: "ja" },
      { name: "tàngmiàn", lang: "zh" },
    ],
    tools: [{}, {}],
    record: { number: "G-18" },
    recipes: [{ id: "pao-de-queijo" }],
  },
  {
    id: "knead",
    slugs: { fr: "petrir", en: "knead" },
    family: "bind",
    sketch: { src: responsiveImage("sketches/gestures/knead.jpg", 1600, 1600) },
    names: [
      { name: "impastare", lang: "it" },
      { name: "gū̃dhnā", lang: "hi" },
      { name: "ʿajana", lang: "ar" },
    ],
    tools: [{}, {}],
    record: { number: "G-20" },
    recipes: [{ id: "flamiche-au-maroilles" }, { id: "pao-de-queijo" }],
  },
  /* ----- pound ----- */
  {
    id: "pound",
    slugs: { fr: "piler-au-mortier", en: "pound-in-a-mortar" },
    family: "pound",
    sketch: { src: responsiveImage("sketches/gestures/pound.jpg", 1600, 1600) },
    names: [
      { name: "tam", lang: "th" },
      { name: "giã", lang: "vi" },
      { name: "martajar", lang: "es" },
    ],
    tools: [{ ref: "krok" }, { ref: "molcajete" }, {}],
    record: { number: "G-16" },
    recipes: [
      { id: "som-tam" },
      { id: "laab-moo" },
      { id: "laab-kai" },
      { id: "laab-ped" },
      { id: "laab-pa" },
      { id: "laab-tao-hu" },
      { id: "laab-ngua" },
      { id: "mole-poblano" },
    ],
  },
  /* ----- keep ----- */
  {
    id: "macerate",
    slugs: { fr: "faire-macerer", en: "macerate" },
    family: "keep",
    sketch: { src: responsiveImage("sketches/gestures/macerate.jpg", 1600, 1600) },
    names: [
      { name: "ngâm", lang: "vi" },
      { name: "tsukeru", lang: "ja" },
    ],
    tools: [{}],
    record: { number: "G-17" },
    recipes: [{ id: "dam-toi" }],
  },
];
