import { UNSAFE_decodeViaTurboStream as decodeTurboStream } from "react-router";
import type { Lang, ScreenId } from "@atlas-gourmand/site/paths";
import { routeId } from "./paths";

/*
 * Another page's data, as the frame reads it (ADR 0017): that page's own prerendered data
 * (`/fr/recherche.data`, `/fr/courses.data`), decoded as a client navigation to it decodes it —
 * its route's loader data. Asked for once per language and visit, and kept in memory. Nothing is
 * added to any other page's HTML, data or bundle.
 *
 * Fetched and decoded here rather than by a router's fetcher: a fetcher's failure reaches the
 * page's error boundary, where a failed read here — offline, a page opened before a release —
 * only leaves what asked for it as it was, and the next ask tries again.
 */

/** A reader of one page's data, once per language: what it gave, and how to ask for it. */
export interface RouteReader<T> {
  /** What a language's read gave, if it already came this visit */
  known(lang: Lang): T | undefined;
  /**
   * Reads the page's data at `path` (its address in `lang`), once: the same promise to every caller
   * while it is under way, the data kept once it came. A failed read is forgotten.
   */
  read(lang: Lang, path: string): Promise<T>;
}

/** A reader of the page of `screen`, `pick` taking what is wanted out of its loader data. */
export function routeReader<T>(
  screen: ScreenId,
  pick: (data: Record<string, unknown>) => T | undefined,
): RouteReader<T> {
  const got = new Map<Lang, T>();
  const pending = new Map<Lang, Promise<T>>();
  return {
    known: (lang) => got.get(lang),
    read(lang, path) {
      const known = got.get(lang);
      if (known) return Promise.resolve(known);
      const asked = pending.get(lang);
      if (asked) return asked;
      const next = (async () => {
        const response = await fetch(`${path}.data`);
        if (!response.ok || !response.body) throw new Error(`${path}.data: ${response.status}`);
        const { value, done } = await decodeTurboStream(response.body, window);
        await done;
        const route = (value as Record<string, { data?: Record<string, unknown> } | undefined>)[
          routeId(screen, lang)
        ];
        const picked = route?.data && pick(route.data);
        if (!picked) throw new Error(`${path}.data holds no ${screen}`);
        got.set(lang, picked);
        return picked;
      })().finally(() => pending.delete(lang));
      pending.set(lang, next);
      return next;
    },
  };
}
