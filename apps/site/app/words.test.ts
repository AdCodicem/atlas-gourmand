import { describe, expect, it } from "vitest";
import { legalCatalogs } from "./words.server";

/** Every leaf of a catalog, by its dotted key. */
const leaves = (catalog: object, prefix = ""): [string, string][] =>
  Object.entries(catalog).flatMap(([k, v]) =>
    typeof v === "string" ? [[`${prefix}${k}`, v]] : leaves(v as object, `${prefix}${k}.`),
  );
const variables = (text: string) => [...text.matchAll(/{{(\w+)}}/g)].map((m) => m[1]).sort();

describe("the site's own words", () => {
  it("say in English all the legal notice says in French, with the same variables", () => {
    const fr = leaves(legalCatalogs.fr);
    const en = new Map(leaves(legalCatalogs.en));
    expect([...en.keys()].sort()).toEqual(fr.map(([k]) => k).sort());
    for (const [key, text] of fr)
      expect(variables(en.get(key) ?? ""), key).toEqual(variables(text));
  });
});
