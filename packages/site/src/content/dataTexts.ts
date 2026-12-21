import { addToBasket, storeLayout } from "@atlas-gourmand/ui";
import { DISH_NAMES } from "./origins";
import type {
  BasketEntry,
  Batch,
  FoodMeasure,
  Foodstuff,
  Ingredient,
  Pantry,
} from "@atlas-gourmand/ui";
import type {
  CountryStructure,
  DemoCountry,
  DemoPlace,
  DemoStore,
  FoodstuffStructure,
  PlaceStructure,
  Preparation,
  PreparationStructure,
  StoreStructure,
} from "./data";

/*
 * The words of `data.ts` beyond the recipe cards — the pantry, the preparations, the stores and the
 * starting basket, the passport's countries and the map's places — and how a language's words are
 * laid over their structures. Each area has its text module per language (`content/<lang>/pantry.ts`,
 * `preparations.ts`, `stores.ts`, `places.ts`); `dressData` dresses all of them at once.
 */

/**
 * The same words in another language: every key the reference language's module writes, a string
 * for each of its strings, a pair for each of its pairs — an entry missing, or one too many, fails
 * to compile.
 */
export type Words<T> = T extends string ? string : { [K in keyof T]: Words<T[K]> };

/* ===== The pantry ===== */

/** A measure's words: how it is written after a number, its name in a unit list, its note. */
export interface FoodMeasureText {
  /** As written after a number, singular then plural: « noix », « pincées » — "knob", "pinches" */
  label: [one: string, other: string];
  /** Its full name for a unit list — the label if absent */
  name?: string;
  /** How the weight was taken, shown beside a result that uses it: « coquille comprise » */
  note?: string;
}

/** A foodstuff's words in one language. */
export interface FoodstuffText {
  /** The catalog's name — what the basket writes and the market is searched for */
  name: string;
  /**
   * The plural, where the language's rule would get it wrong (« piments oiseau », "spinach") — a
   * language writes one wherever another does, even when its own rule would have found it.
   */
  plural?: string;
  /** How its density was taken, shown beside a converted result */
  densityNote?: string;
  /** Its measures' words, by measure id */
  measures?: Record<string, FoodMeasureText>;
}

/** The pantry's words in one language, by pantry ref. */
export type PantryTexts = Record<string, FoodstuffText>;

/** Throws on a word that has no place in the structure — a key that moved, a typo. */
function noStray(keys: Iterable<string>, known: (key: string) => boolean, what: string) {
  for (const key of keys) if (!known(key)) throw new Error(`Words for no ${what} "${key}"`);
}

/** The pantry in a language: each foodstuff dressed in its words — in the structure's order. */
export function dressPantry(
  structures: Record<string, FoodstuffStructure>,
  texts: PantryTexts,
): Pantry {
  noStray(Object.keys(texts), (ref) => ref in structures, "foodstuff");
  return Object.fromEntries(
    Object.entries(structures).map(([ref, { measures: weights, ...food }]): [string, Foodstuff] => {
      const t = texts[ref];
      if (!t) throw new Error(`No words for the foodstuff "${ref}"`);
      const { measures: measureTexts, ...words } = t;
      noStray(
        Object.keys(measureTexts ?? {}),
        (id) => !!weights?.some((m) => m.id === id),
        `measure of "${ref}"`,
      );
      const measures = weights?.map((m): FoodMeasure => {
        const mt = measureTexts?.[m.id];
        if (!mt) throw new Error(`No words for the measure "${m.id}" of "${ref}"`);
        return { ...m, ...mt };
      });
      return [ref, { ...food, ...words, ...(measures ? { measures } : {}) }];
    }),
  );
}

/* ===== The preparations ===== */

/** A preparation's words in one language — see `Preparation`. */
export interface PreparationText {
  /** The name with its article, to open a sentence about it (« le dấm tỏi », "the dấm tỏi") */
  the: string;
  /** What one making fills, with its article (« un bocal », "a jar") */
  vessel: string;
  /** Resting time after the making (« trois jours de repos ») — none when it needs none */
  rest?: string;
  /** How long it keeps, in one handwritten line */
  keeps: string;
}

/** The preparations' words in one language, by pantry ref. */
export type PreparationTexts = Record<string, PreparationText>;

/** The preparations in a language. */
export function dressPreparations(
  structures: PreparationStructure[],
  texts: PreparationTexts,
): Preparation[] {
  noStray(Object.keys(texts), (ref) => structures.some((p) => p.ref === ref), "preparation");
  return structures.map((p) => {
    const t = texts[p.ref];
    if (!t) throw new Error(`No words for the preparation "${p.ref}"`);
    return { ...p, ...t };
  });
}

/** The batches by pantry ref, as `addToBasket` takes them — words have no part in them. */
export function batchesOf(structures: PreparationStructure[]): Record<string, Batch> {
  return Object.fromEntries(structures.map((p) => [p.ref, p.batch]));
}

/* ===== The stores and the starting basket ===== */

/** A store's words: the name the visitor calls it by, and what it is in a few handwritten words. */
export interface StoreText {
  name: string;
  note: string;
}

/** A starting basket line's comments: the buying criterion, the gesture. */
export interface BasketItemText {
  note?: string;
  prep?: string;
}

/** The stores' words in one language. */
export interface StoreTexts {
  /** By store id */
  stores: Record<string, StoreText>;
  /** The starting basket's comments, by pantry ref — only the lines that carry one */
  startingBasket: Record<string, BasketItemText>;
}

/** The stores in a language: each layout made under the name the visitor gives it. */
export function dressStores(
  structures: StoreStructure[],
  texts: Record<string, StoreText>,
): DemoStore[] {
  noStray(Object.keys(texts), (id) => structures.some((s) => s.id === id), "store");
  return structures.map((s) => {
    const t = texts[s.id];
    if (!t) throw new Error(`No words for the store "${s.id}"`);
    return { layout: storeLayout({ ...s, name: t.name }), note: t.note };
  });
}

/** The key of a starting basket line's buying criterion: the mockup's own, never a recipe's. */
export const startingNoteKey = (ref: string) => `demo:start:${ref}`;

/**
 * What the mockup's basket holds on arrival: its lines poured as the journal keeps them — refs,
 * amounts, the keys of their criteria (`startingNoteKey`) —, the same in every language.
 */
export function startingBasketOf(items: Ingredient[], pantry: Pantry): BasketEntry[] {
  return addToBasket(
    [],
    items.map((i) => ({ ...i, noteKey: startingNoteKey(i.ref) })),
    { pantry },
  );
}

/** The starting basket's criteria in a language, by their key. */
export function startingNotes(
  items: Ingredient[],
  texts: Record<string, BasketItemText>,
): Record<string, string> {
  noStray(Object.keys(texts), (ref) => items.some((i) => i.ref === ref), "basket line");
  return Object.fromEntries(
    Object.entries(texts)
      .filter(([, t]) => t.note)
      .map(([ref, t]) => [startingNoteKey(ref), t.note!]),
  );
}

/* ===== The passport's countries and the map's places ===== */

/** The geography's words in one language. */
export interface PlaceTexts {
  /** Each country's name as the journal writes it, by ISO 3166-1 alpha-2 code in the reader's language (« Viêt Nam », "Vietnam", "Morocco") */
  countries: Record<string, string>;
  /** Each region's name, by `countryCode|regionId` (« VN|hanoi »: « Hanoï », "Hanoi") */
  regions: Record<string, string>;
  /**
   * Each subdivision of a detailed country, by ISO 3166-2 code, as the journal writes it in the
   * reader's language (« FR-BRE »: « Bretagne », “Brittany”) — the content's spelling wins over the
   * dataset's, as for the countries
   */
  subdivisions: Record<string, string>;
  /**
   * Each place's label, by recipe id: the reader's name for the dish, in Latin letters (« Tajine
   * mrouzia », "Mrouzia tagine", « Salade grecque ») — its own name, in its own script, comes from
   * `DISH_NAMES` (origins.ts) and is written under it
   */
  labels: Record<string, string>;
}

function countryName(texts: PlaceTexts, code: string): string {
  const name = texts.countries[code];
  if (!name) throw new Error(`No name for the country "${code}"`);
  return name;
}

function regionName(texts: PlaceTexts, code: string, regionId: string): string {
  const name = texts.regions[`${code}|${regionId}`];
  if (!name) throw new Error(`No name for the region "${code}|${regionId}"`);
  return name;
}

/** The passport's countries in a language. */
export function dressCountries(structures: CountryStructure[], texts: PlaceTexts): DemoCountry[] {
  return structures.map((c) => ({
    ...c,
    country: countryName(texts, c.countryCode),
    ...(c.regionId ? { region: regionName(texts, c.countryCode, c.regionId) } : {}),
  }));
}

/** The map's places in a language. */
export function dressPlaces(structures: PlaceStructure[], texts: PlaceTexts): DemoPlace[] {
  noStray(Object.keys(texts.labels), (id) => structures.some((p) => p.id === id), "place");
  return structures.map((p) => {
    const label = texts.labels[p.id];
    if (!label) throw new Error(`No label for the place "${p.id}"`);
    return {
      ...p,
      label,
      native: DISH_NAMES[p.id],
      country: countryName(texts, p.countryCode),
      region: regionName(texts, p.countryCode, p.regionId),
    };
  });
}

/* ===== All of it ===== */

/** Every structure of `data.ts` beyond the recipe cards (`dataStructures`). */
export interface DataStructures {
  pantry: Record<string, FoodstuffStructure>;
  preparations: PreparationStructure[];
  startingBasket: Ingredient[];
  stores: StoreStructure[];
  countries: CountryStructure[];
  places: PlaceStructure[];
}

/** Every text module of `data.ts` beyond the recipe cards, in one language. */
export interface DataTexts {
  pantry: PantryTexts;
  preparations: PreparationTexts;
  stores: StoreTexts;
  places: PlaceTexts;
}

/** What a screen reads of `data.ts` beyond the recipe cards, in one language. */
export interface DataContent {
  pantry: Pantry;
  preparations: Preparation[];
  /** The same in every language: a batch holds no word */
  batches: Record<string, Batch>;
  /** The mockup's basket on arrival, as the journal keeps it — the same in every language */
  startingBasket: BasketEntry[];
  /** Its buying criteria in this language, by key (`startingNoteKey`) */
  startingNotes: Record<string, string>;
  stores: DemoStore[];
  countries: DemoCountry[];
  places: DemoPlace[];
}

/** The structures of `data.ts` dressed in one language's words. */
export function dressData(structures: DataStructures, texts: DataTexts): DataContent {
  const pantry = dressPantry(structures.pantry, texts.pantry);
  return {
    pantry,
    preparations: dressPreparations(structures.preparations, texts.preparations),
    batches: batchesOf(structures.preparations),
    startingBasket: startingBasketOf(
      structures.startingBasket.map((i) => ({ ...i, ...texts.stores.startingBasket[i.ref] })),
      pantry,
    ),
    startingNotes: startingNotes(structures.startingBasket, texts.stores.startingBasket),
    stores: dressStores(structures.stores, texts.stores.stores),
    countries: dressCountries(structures.countries, texts.places),
    places: dressPlaces(structures.places, texts.places),
  };
}
