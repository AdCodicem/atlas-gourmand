import { isValidElement } from "react";

/*
 * Structure and text, kept apart. The data modules hold what doesn't change with the language —
 * ids, refs, quantities, facets, coordinates, inks; one text module per language holds the words,
 * keyed the same way. `withTexts` lays a language's words over the structure.
 *
 * A text module mirrors the structure it dresses: an object by its keys; a list of things that
 * carry a key of their own (`id`, then `ref`) by that key — never by position, so a line can move
 * without its words going to its neighbor; any other list by position.
 */

/** What a list's items are keyed by in a text module, in order of preference. */
const ITEM_KEYS = ["id", "ref"] as const;

type Keyed = { id: string } | { ref: string };

/** The words of a structure, as a text module writes them. */
export type Texts<T> = T extends string
  ? string
  : T extends readonly (infer E)[]
    ? E extends Keyed
      ? { [key: string]: Texts<E> }
      : E extends string
        ? readonly string[]
        : readonly Texts<E>[]
    : T extends object
      ? { [K in keyof T]?: Texts<NonNullable<T[K]>> }
      : never;

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  !!v &&
  typeof v === "object" &&
  !isValidElement(v) &&
  (Object.getPrototypeOf(v) === Object.prototype || Object.getPrototypeOf(v) === null);

function itemKey(item: unknown): string | undefined {
  if (!isPlainObject(item)) return undefined;
  for (const k of ITEM_KEYS) if (typeof item[k] === "string") return item[k] as string;
  return undefined;
}

/**
 * A structure dressed in a language's words: every string of `texts` written where its key says,
 * the rest of the structure untouched. A text with no place in the structure is an error — a key
 * that moved, a typo — never silently dropped.
 */
export function withTexts<T>(structure: T, texts: unknown, path = "$"): T {
  if (texts === undefined) return structure;
  if (typeof texts === "string") return texts as T;
  if (Array.isArray(structure)) {
    const keyed = structure.length > 0 && structure.every((it) => itemKey(it) !== undefined);
    if (keyed && isPlainObject(texts)) {
      const known = new Set(structure.map(itemKey));
      for (const k of Object.keys(texts))
        if (!known.has(k)) throw new Error(`withTexts: no item "${k}" at ${path}`);
      return structure.map((it) => {
        const k = itemKey(it)!;
        return withTexts(it, texts[k], `${path}[${k}]`);
      }) as T;
    }
    if (Array.isArray(texts)) {
      if (structure.length === 0) return texts as T;
      return structure.map((it, i) => withTexts(it, texts[i], `${path}[${i}]`)) as T;
    }
    throw new Error(`withTexts: expected a list at ${path}`);
  }
  if (isPlainObject(texts)) {
    const base: Record<string, unknown> = isPlainObject(structure) ? { ...structure } : {};
    for (const [k, v] of Object.entries(texts)) base[k] = withTexts(base[k], v, `${path}.${k}`);
    return base as T;
  }
  if (Array.isArray(texts)) return texts as T;
  throw new Error(`withTexts: unexpected text at ${path}`);
}

/** Every path a text module writes — what the completeness test compares from one language to another. */
export function textPaths(texts: unknown, path = ""): string[] {
  if (typeof texts === "string") return [path];
  if (Array.isArray(texts)) return texts.flatMap((t, i) => textPaths(t, `${path}[${i}]`));
  if (isPlainObject(texts))
    return Object.entries(texts).flatMap(([k, v]) => textPaths(v, path ? `${path}.${k}` : k));
  return [];
}
