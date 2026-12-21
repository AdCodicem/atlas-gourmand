import type { Script, ShoppingData } from "@atlas-gourmand/site/content";
import type { Lang } from "@atlas-gourmand/site/paths";
import { routeReader } from "./routeData";

/*
 * The shopping slice, as the header's drawer reads it on another page (ADR 0017): the shopping
 * page's own data (`/fr/courses.data`) — the words the basket is dressed with and the scripts they
 * write —, asked for on the drawer's first opening, once per language and visit (`routeData.ts`).
 * A failed read leaves the drawer saying so, its retry asking again.
 */

/** What the drawer reads of the shopping page: its slice and the scripts its words write. */
export interface ShoppingRead {
  data: ShoppingData;
  scripts: Script[];
}

const reader = routeReader<ShoppingRead>("shopping", (d) =>
  d.data
    ? { data: d.data as ShoppingData, scripts: (d.scripts as Script[] | undefined) ?? [] }
    : undefined,
);

/** The shopping slice in a language, if already read this visit. */
export const shoppingRead = (lang: Lang): ShoppingRead | undefined => reader.known(lang);

/** Reads the shopping page's data at `path` (its address in `lang`), once. */
export const readShopping = (lang: Lang, path: string): Promise<ShoppingRead> =>
  reader.read(lang, path);
