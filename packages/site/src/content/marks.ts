/*
 * The marks a text of the content carries, read as words. A recipe's step, a sheet's `uses` cite
 * what has a page as « [[ref|texte]] » and an oven temperature as « [[oven:180]] »; where nothing
 * opens a preview (the cooking mode, the structured data, a page without previews), the marks read
 * as their plain words. A page that carries previews turns them into `Peek`s (`linkedWords`).
 */

/** « [[ref|texte]] » — how a text of the data cites something that has a page. */
export const MARK = /\[\[([a-z0-9-]+)\|([^\]]+)\]\]/g;

/**
 * « ((jusqu'à…)) » — a cue in a step's line: what the cook watches for to know the action is done,
 * written in the action's own sentence. The page draws it after an eye, in italics; read as words
 * elsewhere. One capture: `split` keeps the cue's words at the odd indexes.
 */
export const CUE = /\(\(([^()]+)\)\)/g;

/**
 * A step's lines — one action each, a line break between them (`dressRecipePages` joins a step
 * written as a list). A line an optional took whole with it (« {{ref|…}} ») is gone, not empty.
 */
export function stepLines(body: string): string[] {
  return body
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

/**
 * « [[oven:180]] » — an oven temperature in a step, in °C as the journal writes it (a conventional
 * oven): the page writes it for the reader's oven, 20 °C lower for a fan oven (`FAN_OFFSET_C`).
 */
const OVEN = /\[\[oven:(\d+)\]\]/g;

/** How a temperature reads — the journal's own by default, « 180 °C ». */
export type OvenWords = (celsius: number) => string;

/** The journal's own oven: a temperature as the recipe writes it, for a conventional oven. */
export const asWritten: OvenWords = (celsius) => `${celsius} °C`;

/** The text with its oven temperatures written for the reader's oven. */
export function ovenWords(text: string, say: OvenWords = asWritten): string {
  return text.replace(OVEN, (_whole, c: string) => say(Number(c)));
}

/**
 * The text with its marks read as their plain words — where nothing opens a preview (the cooking
 * mode, the structured data) — and its oven temperatures written by `say` (the journal's own when
 * absent: the recipe as written).
 */
export function plain(text: string, say?: OvenWords): string {
  return ovenWords(text, say)
    .replace(MARK, (_whole, _ref, words: string) => words)
    .replace(CUE, (_whole, words: string) => words);
}
