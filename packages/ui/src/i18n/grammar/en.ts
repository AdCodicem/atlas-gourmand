import type { Unit } from "../../components/recipe/scaling";
import type { Grammar } from "./types";

/** English spelling of each unit, singular then plural — metric symbols never agree. */
const UNIT_LABELS: Record<Unit, [one: string, other: string]> = {
  g: ["g", "g"],
  kg: ["kg", "kg"],
  ml: ["ml", "ml"],
  cl: ["cl", "cl"],
  dl: ["dl", "dl"],
  l: ["l", "l"],
  tbsp: ["tbsp", "tbsp"],
  tsp: ["tsp", "tsp"],
  bunch: ["bunch", "bunches"],
  clove: ["clove", "cloves"],
  leaf: ["leaf", "leaves"],
  branch: ["branch", "branches"],
  stem: ["stalk", "stalks"],
  sprig: ["sprig", "sprigs"],
  stick: ["stick", "sticks"],
  piece: ["piece", "pieces"],
  slice: ["slice", "slices"],
  packet: ["packet", "packets"],
};

/** Words after which the agreement stops: "sticks of cinnamon", "eggs (for the bò tái)". */
const STOP_WORDS = new Set(["of", "for", "with", "without", "in", "on", "and", "or", "&", "to"]);

/** Irregular plurals a kitchen meets, and the words that don't change. */
const IRREGULAR: Record<string, string> = {
  leaf: "leaves",
  loaf: "loaves",
  half: "halves",
  knife: "knives",
  tomato: "tomatoes",
  potato: "potatoes",
  mango: "mangoes",
  chili: "chilies",
  foot: "feet",
  tooth: "teeth",
  mouse: "mice",
  goose: "geese",
};
const UNCHANGED = new Set(["fish", "sheep", "shrimp", "squid", "deer", "rice", "anise", "garlic"]);

function pluralWord(w: string): string {
  const l = w.toLocaleLowerCase("en");
  if (UNCHANGED.has(l)) return w;
  // Already plural (« chickpeas », « bean sprouts »): a name the catalog writes in the plural
  // stays as it is — only a final -ss, -us or -is is a singular's.
  if (/[^sui]s$/.test(l)) return w;
  if (IRREGULAR[l]) return w.slice(0, 1) + IRREGULAR[l].slice(1);
  if (/[^aeiou]y$/.test(l)) return w.slice(0, -1) + "ies";
  if (/(s|x|z|ch|sh)$/.test(l)) return w + "es";
  return w + "s";
}

/**
 * English: one, or a part of one, is singular — "1 lime", "½ lime", "¾ bunch"; more than one, or
 * none, is plural — "1 ½ cups", "0 limes".
 */
const isPlural = (count: number) => count > 1 || count === 0;

/**
 * Agrees a name to the count. English marks the head noun, which comes last before the first
 * preposition or parenthesis: "lime" → "limes", "stick of cinnamon" → "sticks of cinnamon",
 * "green chili" → "green chilies", "egg (for the bò tái)" → "eggs (for the bò tái)".
 */
function pluralName(name: string, count: number, override?: string): string {
  if (!isPlural(count)) return name;
  if (override) return override;
  const words = name.split(" ");
  let end = words.findIndex((w) => STOP_WORDS.has(w.toLocaleLowerCase("en")) || w.startsWith("("));
  if (end === -1) end = words.length;
  if (end === 0) return name;
  words[end - 1] = pluralWord(words[end - 1]);
  return words.join(" ");
}

export const en: Grammar = {
  lang: "en",
  locale: "en",
  intl: "en-US",
  isPlural,
  pluralName,
  caliber: (larger) => (larger ? "large" : "small"),
  unitLabel: (unit, count) => UNIT_LABELS[unit][isPlural(count) ? 1 : 0],
  // "¾ cup", "1 ½ cups" — and "0 cups": nothing at all is counted in the plural.
  isPluralMeasure: isPlural,
  of: (name) => `of ${name}`,
  elides: () => false,
  article: () => "plain",
  decimal: (value, digits = 1) => String(Math.round(value * 10 ** digits) / 10 ** digits),
  list: (items) =>
    items.length < 2
      ? (items[0] ?? "")
      : items.length === 2
        ? `${items[0]} and ${items[1]}`
        : `${items.slice(0, -1).join(", ")}, and ${items.at(-1)}`,
  // "without red meat, pork, or alcohol"
  norList: (items) =>
    items.length < 2
      ? (items[0] ?? "")
      : items.length === 2
        ? `${items[0]} or ${items[1]}`
        : `${items.slice(0, -1).join(", ")}, or ${items.at(-1)}`,
};
