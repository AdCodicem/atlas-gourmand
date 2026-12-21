import type { Unit } from "../../components/recipe/scaling";
import type { Grammar } from "./types";

/** French spelling of each unit, singular then plural — the code is English, the page is French. */
const UNIT_LABELS: Record<Unit, [one: string, other: string]> = {
  g: ["g", "g"],
  kg: ["kg", "kg"],
  ml: ["ml", "ml"],
  cl: ["cl", "cl"],
  dl: ["dl", "dl"],
  l: ["l", "l"],
  tbsp: ["c. à s.", "c. à s."],
  tsp: ["c. à c.", "c. à c."],
  bunch: ["botte", "bottes"],
  clove: ["gousse", "gousses"],
  leaf: ["feuille", "feuilles"],
  branch: ["branche", "branches"],
  stem: ["tige", "tiges"],
  sprig: ["brin", "brins"],
  stick: ["bâton", "bâtons"],
  piece: ["pièce", "pièces"],
  slice: ["tranche", "tranches"],
  packet: ["sachet", "sachets"],
};

/** Words after which the agreement stops: « bâtons de cannelle », « œufs (pour le bò tái) ». */
const STOP_WORDS = new Set([
  "de",
  "du",
  "des",
  "à",
  "au",
  "aux",
  "en",
  "pour",
  "avec",
  "sans",
  "et",
  "ou",
  "&",
  "dans",
  "sur",
  "par",
  "le",
  "la",
  "les",
]);
/** Irregular plurals you come across in cooking — the rest follow the general rules. */
const AL_TAKES_S = new Set(["bal", "carnaval", "festival", "récital", "régal", "chacal"]);
const OU_TAKES_X = new Set(["bijou", "caillou", "chou", "genou", "hibou", "joujou", "pou"]);
const EU_TAKES_S = new Set(["pneu", "bleu", "émeu", "landau", "sarrau"]);

function pluralWord(w: string): string {
  const l = w.toLocaleLowerCase("fr");
  if (/[sxz]$/.test(l)) return w;
  if (/al$/.test(l) && !AL_TAKES_S.has(l)) return w.slice(0, -2) + "aux";
  if (/(eau|au|eu)$/.test(l)) return EU_TAKES_S.has(l) ? w + "s" : w + "x";
  if (/ou$/.test(l)) return OU_TAKES_X.has(l) ? w + "x" : w + "s";
  return w + "s";
}

/** French: 1.5 stays singular — the plural starts at two. */
const isPlural = (count: number) => count >= 2;

/**
 * What elides « de »: a vowel, and the mute h of the few foodstuffs that have one (« d'huile »,
 * « d'herbes »). An aspirated h keeps its « de » (« de haricots », « de hareng », « de homard »),
 * and so does a y (« de yaourt »).
 */
const ELIDES = /^([aeiouàâéèêëîïôœû]|h(uile|erbe|uître|ydromel|ibiscus|ysope))/i;

/**
 * Agrees a name to the count: each word takes the plural mark up to the first preposition,
 * elision or parenthesis — « citron vert » → « citrons verts », « bâton de cannelle » → « bâtons
 * de cannelle », « œuf (pour le bò tái) » → « œufs (pour le bò tái) ».
 */
function pluralName(name: string, count: number, override?: string): string {
  if (!isPlural(count)) return name;
  if (override) return override;
  let done = false;
  return name
    .split(" ")
    .map((w) => {
      if (done) return w;
      const l = w.toLocaleLowerCase("fr");
      if (STOP_WORDS.has(l) || /^[dl]['’]/.test(l) || w.startsWith("(")) {
        done = true;
        return w;
      }
      return pluralWord(w);
    })
    .join(" ");
}

export const fr: Grammar = {
  lang: "fr",
  locale: "fr",
  intl: "fr-FR",
  isPlural,
  pluralName,
  caliber: (larger, count, feminine) =>
    pluralName(larger ? (feminine ? "grosse" : "gros") : feminine ? "petite" : "petit", count),
  unitLabel: (unit, count) => UNIT_LABELS[unit][isPlural(count) ? 1 : 0],
  isPluralMeasure: isPlural,
  of: (name) => (ELIDES.test(name) ? `d'${name}` : `de ${name}`),
  elides: (name) => ELIDES.test(name),
  article: (name, gender) => (ELIDES.test(name) ? "elided" : gender === "f" ? "feminine" : "plain"),
  decimal: (value, digits = 1) => {
    const r = Math.round(value * 10 ** digits) / 10 ** digits;
    return String(r).replace(".", ",");
  },
  list: (items) =>
    items.length < 2 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} et ${items.at(-1)}`,
  // « sans ail ni oignon », « sans viande rouge, ni porc, ni alcool »
  norList: (items) =>
    items.length < 3
      ? items.join(" ni ")
      : `${items[0]}${items
          .slice(1)
          .map((x) => `, ni ${x}`)
          .join("")}`,
};
