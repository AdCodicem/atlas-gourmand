import { LANGS, PSEUDO, isPseudo } from "@atlas-gourmand/ui";
import { describe, expect, it } from "vitest";
import { contentOf, TEXTS } from "./contentOf";
import { textPaths } from "./texts";

/*
 * Every language says everything the French says, and nothing it doesn't. A sentence written in
 * French and not in English fails here: the journal never ships a content in one language only.
 */

describe("content", () => {
  for (const lang of LANGS.filter((l) => l !== "fr"))
    for (const module of Object.keys(TEXTS.fr) as Array<keyof (typeof TEXTS)["fr"]>)
      it(`${module} is complete in ${lang}`, () => {
        expect(textPaths(TEXTS[lang][module]).sort()).toEqual(textPaths(TEXTS.fr[module]).sort());
      });

  it("is mirrored in the pseudo-locale", () => {
    for (const r of contentOf(PSEUDO).recipes) expect(isPseudo(r.title), r.id).toBe(true);
  });
});
