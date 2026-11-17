import type { UiKey, UiT } from "../../i18n/i18n";

/** A placeholder no catalog writes (Unicode private use): what a sentence is split around. */
const SLOT = "";

/**
 * A translated sentence split around one of its interpolations — `[before, after]` — so the
 * words around it can be set apart (a green « avec », words only a screen reader hears) while
 * the sentence stays whole in the catalog: word order is the language's, never the code's.
 */
export function around(
  t: UiT,
  key: UiKey,
  slot: string,
  vars: Record<string, unknown> = {},
): [before: string, after: string] {
  const [before = "", after = ""] = t(key, { ...vars, [slot]: SLOT }).split(SLOT);
  return [before, after];
}
