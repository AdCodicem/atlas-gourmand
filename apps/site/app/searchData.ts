import type { Script, SearchData } from "@atlas-gourmand/site/content";
import type { Lang } from "@atlas-gourmand/site/paths";
import { routeReader } from "./routeData";

/*
 * The search's slice, as the header's field reads it on another page (ADR 0017): the search page's
 * own data — its slice and the scripts it writes —, asked for on the field's first focus, once per
 * language and visit (`routeData.ts`). A failed read only leaves the field on « Recherche
 * avancée », and the next focus asks again.
 */

/** What the header reads of the search page: its slice and the scripts its words write. */
export interface SearchRead {
  data: SearchData;
  scripts: Script[];
}

const reader = routeReader<SearchRead>("search", (d) =>
  d.data
    ? { data: d.data as SearchData, scripts: (d.scripts as Script[] | undefined) ?? [] }
    : undefined,
);

/** The search's slice in a language, if already read this visit. */
export const searchRead = (lang: Lang): SearchRead | undefined => reader.known(lang);

/** Reads the search page's data at `path` (its address in `lang`), once. */
export const readSearch = (lang: Lang, path: string): Promise<SearchRead> =>
  reader.read(lang, path);
