import { describe, expect, it } from "vitest";
import { isPseudo, PSEUDO } from "@atlas-gourmand/ui";
import { siteResources } from ".";

/*
 * The site's catalogs: English says everything French says — every key, every plural pair, every
 * interpolation —, and the pseudo-locale mirrors all of it. A French word without its English
 * fails here before a reader ever sees it.
 */

/** Every key path of a catalog, plural forms included. */
const keys = (o: object, p = ""): string[] =>
  Object.entries(o).flatMap(([k, v]) =>
    typeof v === "string" ? [p + k] : keys(v as object, `${p}${k}.`),
  );
const at = (o: object, path: string) =>
  path.split(".").reduce<unknown>((x, k) => (x as Record<string, unknown>)[k], o) as string;
const vars = (s: string) => [...s.matchAll(/\{\{(\w+)/g)].map((m) => m[1]).sort();

describe("the site's catalogs", () => {
  for (const ns of Object.keys(siteResources.fr) as Array<keyof typeof siteResources.fr>) {
    it(`${ns} says in English everything it says in French`, () => {
      expect(keys(siteResources.en[ns]).sort()).toEqual(keys(siteResources.fr[ns]).sort());
    });

    it(`${ns} keeps every interpolation, and every plural its singular`, () => {
      for (const k of keys(siteResources.fr[ns])) {
        expect(vars(at(siteResources.en[ns], k)), k).toEqual(vars(at(siteResources.fr[ns], k)));
        if (k.endsWith("_other"))
          expect(keys(siteResources.fr[ns])).toContain(k.replace(/_other$/, "_one"));
      }
    });

    it(`${ns} is mirrored in the pseudo-locale`, () => {
      for (const k of keys(siteResources.fr[ns]))
        expect(isPseudo(at(siteResources[PSEUDO][ns], k)), k).toBe(true);
    });
  }
});
