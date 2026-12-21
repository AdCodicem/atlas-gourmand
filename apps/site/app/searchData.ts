import { UNSAFE_decodeViaTurboStream as decodeTurboStream } from "react-router";
import type { Script, SearchData } from "@atlas-gourmand/site/content";
import type { Lang } from "@atlas-gourmand/site/paths";
import { routeId } from "./paths";

/*
 * The search's slice, as the header's field reads it on another page (ADR 0017): the search page's
 * own prerendered data (`/fr/recherche.data`), decoded as a client navigation to that page decodes
 * it — the search route's loader data, its slice and the scripts it writes. Asked for on the
 * field's first focus, once per language and visit, and kept in memory. Nothing is added to any
 * other page's HTML, data or bundle: the field and the engine are the frame's code, their data the
 * search page's.
 *
 * Fetched and decoded here rather than by a router's fetcher: a fetcher's failure reaches the
 * page's error boundary, where a failed read here — offline, a page opened before a release —
 * only leaves the field on « Recherche avancée », and the next focus asks again.
 */

/** What the header reads of the search page: its slice and the scripts its words write. */
export interface SearchRead {
  data: SearchData;
  scripts: Script[];
}

/** What each language's read gave, once it gave it. */
const read = new Map<Lang, SearchRead>();
/** The reads under way, one per language. */
const pending = new Map<Lang, Promise<SearchRead>>();

/** The search's slice in a language, if already read this visit. */
export const searchRead = (lang: Lang): SearchRead | undefined => read.get(lang);

/**
 * Reads the search page's data at `path` (its address in `lang`), once: the same promise to every
 * caller while it is under way, the slice kept once it came. A failed read is forgotten, so the
 * next call asks again.
 */
export function readSearch(lang: Lang, path: string): Promise<SearchRead> {
  const known = read.get(lang);
  if (known) return Promise.resolve(known);
  const asked = pending.get(lang);
  if (asked) return asked;
  const next = (async () => {
    const response = await fetch(`${path}.data`);
    if (!response.ok || !response.body) throw new Error(`${path}.data: ${response.status}`);
    const { value, done } = await decodeTurboStream(response.body, window);
    await done;
    const route = (value as Record<string, { data?: Partial<SearchRead> } | undefined>)[
      routeId("search", lang)
    ];
    if (!route?.data?.data) throw new Error(`${path}.data holds no search`);
    const got = { data: route.data.data, scripts: route.data.scripts ?? [] };
    read.set(lang, got);
    return got;
  })().finally(() => pending.delete(lang));
  pending.set(lang, next);
  return next;
}
