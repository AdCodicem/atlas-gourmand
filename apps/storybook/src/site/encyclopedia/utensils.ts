import type { Lang, MapArea, RangeMapFrame } from "@atlas-gourmand/ui";
import type {
  EncyclopediaDrawing,
  EncyclopediaMention,
  EncyclopediaName,
  EncyclopediaNote,
  EncyclopediaOffer,
} from "../encyclopediaData";
import { utensilSheets as frUtensilSheets } from "../content/fr/utensilSheets";
import { dressUtensilSheets } from "../content/utensilSheetTexts";
import stickyRiceSteamerSketch from "../../assets/sketches/sticky-rice-steamer.jpg";
import molcajeteSketch from "../../assets/sketches/molcajete.jpg";
import tagineSketch from "../../assets/sketches/tagine.jpg";
import krokSketch from "../../assets/sketches/krok.jpg";
import couscoussierSketch from "../../assets/sketches/couscoussier.jpg";
import noodleBasketSketch from "../../assets/sketches/noodle-basket.jpg";

/** One sheet of the encyclopedia's utensil side, as a screen reads it: its structure dressed in one language's words. */
export interface UtensilSheet {
  id: string;
  slugs: Record<Lang, string>;
  name: string;
  /** BCP 47 language of `name` */
  lang?: string;
  /** The name with its article, for « Voir les recettes avec un huad » */
  of: string;
  /** English key of the use (« steam », « mortar »…) and its label */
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

/**
 * A utensil sheet without its words — the same in every language. The words are in each
 * language's text module (`content/<lang>/utensilSheets.ts`, typed by `UtensilSheetText`).
 */
export interface UtensilSheetStructure {
  id: string;
  slugs: Record<Lang, string>;
  /**
   * BCP 47 language of the name, when it is the thing's own name, the same in every language
   * (« lo » for the huad). Left out for a name each language writes its own way (« Tajine »,
   * “Tagine”): the dressed sheet then takes the reading language.
   */
  lang?: string;
  /** English key of the use (« steam », « mortar »…) */
  category: string;
  /** Each name as its own language writes it — its `where` and `gloss` are words */
  names: Array<Pick<EncyclopediaName, "name" | "lang">>;
  /** Each area's outline and ink — its legend line is words */
  areas: Array<Omit<MapArea, "label">>;
  frame: RangeMapFrame;
  record: Pick<UtensilSheet["record"], "number">;
  sketch: Pick<EncyclopediaDrawing, "src">;
  buy: { offers: Array<Omit<EncyclopediaOffer, "product" | "details" | "note">> };
  /** The recipes cited, from indispensable to garnish — each one's role is words */
  recipes: Array<Pick<EncyclopediaMention, "id">>;
}

export const utensilSheetStructures: UtensilSheetStructure[] = [
  {
    id: "sticky-rice-steamer",
    slugs: { fr: "huad", en: "huad" },
    lang: "lo",
    category: "steam",
    names: [
      { name: "huad", lang: "lo" },
      { name: "mo nueng", lang: "lo" },
      { name: "tip khao", lang: "lo" },
      { name: "kratip", lang: "th" },
    ],
    areas: [
      {
        id: "grown",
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
    record: { number: "012" },
    sketch: { src: stickyRiceSteamerSketch },
    buy: {
      offers: [
        { partner: "ustensiles", kind: "kit", price: 34 },
        { partner: "mekong", kind: "single", price: 8.5 },
        { partner: "ustensiles", kind: "serving", price: 12 },
      ],
    },
    recipes: [{ id: "larb-kai" }],
  },
  {
    id: "molcajete",
    slugs: { fr: "molcajete", en: "molcajete" },
    lang: "es",
    category: "mortar",
    names: [
      { name: "molcajete", lang: "es" },
      { name: "tejolote", lang: "es" },
      { name: "molcaxitl", lang: "nah" },
    ],
    areas: [
      {
        id: "origin",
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
    record: { number: "013" },
    sketch: { src: molcajeteSketch },
    buy: {
      offers: [
        { partner: "ustensiles", kind: "stone", price: 59 },
        { partner: "ustensiles", kind: "serving", price: 32 },
      ],
    },
    recipes: [{ id: "mole-poblano" }],
  },
  {
    id: "tagine",
    slugs: { fr: "tajine", en: "tagine" },
    category: "simmer",
    names: [
      { name: "ṭajin", lang: "ar" },
      { name: "kanoun", lang: "ar" },
      { name: "tágēnon", lang: "grc" },
    ],
    areas: [
      {
        id: "grown",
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
    record: { number: "014" },
    sketch: { src: tagineSketch },
    buy: {
      offers: [
        { partner: "ustensiles", kind: "clay", price: 29 },
        { partner: "ustensiles", kind: "single", price: 14.5 },
      ],
    },
    recipes: [{ id: "mrouzia-tagine" }],
  },
  {
    id: "krok",
    slugs: { fr: "krok", en: "krok" },
    lang: "th",
    category: "mortar",
    names: [
      { name: "krok din", lang: "th" },
      { name: "sak mai", lang: "th" },
      { name: "pok pok", lang: "th" },
    ],
    areas: [
      {
        id: "grown",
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
    record: { number: "015" },
    sketch: { src: krokSketch },
    buy: {
      offers: [
        { partner: "ustensiles", kind: "kit", price: 39 },
        { partner: "mekong", kind: "single", price: 9.5 },
      ],
    },
    recipes: [{ id: "som-tam" }],
  },
  {
    id: "couscoussier",
    slugs: { fr: "couscoussier", en: "couscoussier" },
    lang: "ar",
    category: "steam",
    names: [
      { name: "keskes", lang: "ar" },
      { name: "taseksut", lang: "ber" },
      { name: "couscoussier", lang: "fr" },
    ],
    areas: [
      {
        id: "grown",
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
    record: { number: "016" },
    sketch: { src: couscoussierSketch },
    buy: {
      offers: [
        { partner: "ustensiles", kind: "kit", price: 32 },
        { partner: "ustensiles", kind: "kit", price: 74 },
      ],
    },
    recipes: [],
  },
  {
    id: "noodle-basket",
    slugs: { fr: "vot-trung", en: "vot-trung" },
    lang: "vi",
    category: "blanch",
    names: [
      { name: "vợt trụng", lang: "vi" },
      { name: "vợt trụng bánh phở", lang: "vi" },
      { name: "vợt lưới", lang: "vi" },
    ],
    areas: [
      {
        id: "grown",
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
    record: { number: "017" },
    sketch: { src: noodleBasketSketch },
    buy: {
      offers: [
        { partner: "mekong", kind: "single", price: 8.9 },
        { partner: "ustensiles", kind: "kit", price: 15.5 },
      ],
    },
    recipes: [{ id: "pho-bo" }],
  },
];

/**
 * TODO(i18n): the sheets in French, for the modules that don't read `useContent()` yet — it goes
 * once none of them does.
 */
export const utensilSheets: UtensilSheet[] = dressUtensilSheets(
  utensilSheetStructures,
  frUtensilSheets,
  "fr",
).utensilSheets;
