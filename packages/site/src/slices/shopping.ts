import type { Foodstuff, Locale } from "@atlas-gourmand/ui";
import { basketNoteTable } from "../content/basketNotes";
import { contentOf } from "../content/contentOf";
import { peekData, type PeekData } from "./peeks";
import type { SliceOptions } from "./recipe";
import { scriptsOf } from "./scripts";
import type { ShoppingData, ShoppingFood } from "./shoppingModel";

export * from "./shoppingModel";

/*
 * What the shopping list reads (M07): the words a basket is dressed with — the journal keeps refs,
 * amounts and the keys of the lines that wrote a criterion, never a word (#196) — and the stores it
 * is walked through. The shopping page carries it, and the header's drawer reads it on its first
 * opening. The basket itself is never in it: the page is prerendered for every reader and filled
 * once hydrated.
 */

/** A foodstuff as the list dresses it — its comments, its breaks, its measures stay behind. */
function shoppingFood(f: Foodstuff): ShoppingFood {
  return {
    name: f.name,
    ...(f.plural !== undefined && { plural: f.plural }),
    ...(f.whole !== undefined && { whole: f.whole }),
    ...(f.caliber !== undefined && { caliber: f.caliber }),
    aisle: f.aisle,
    ...(f.zone !== undefined && { zone: f.zone }),
  };
}

/** What the shopping list reads, in a locale; `published` keeps the criteria and the previews to the site's. */
export function shoppingData(locale: Locale, options: SliceOptions = {}): ShoppingData {
  const content = contentOf(locale);
  const published = options.published ?? (() => true);
  const bought = Object.entries(content.pantry).filter(([, f]) => f.bought !== false);
  const peeks: Record<string, PeekData> = {};
  for (const [ref] of bought) {
    const peek = peekData(ref, locale, { published, section: "buy" });
    if (peek?.kind === "ingredient") peeks[ref] = peek;
  }
  const pages = Object.fromEntries(
    Object.entries(content.recipePages).filter(([id]) => published(id)),
  );
  const slice = {
    locale: content.locale,
    lang: content.lang,
    pantry: Object.fromEntries(bought.map(([ref, f]) => [ref, shoppingFood(f)])),
    notes: basketNoteTable(pages),
    stores: content.stores.map((st) => ({ layout: st.layout, note: st.note })),
    peeks,
  };
  return { ...slice, scripts: scriptsOf(slice) };
}
