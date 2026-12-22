import { useCallback } from "react";
import {
  useAllergyWarning as useAllergyWarning_,
  useOvenWords as useSiteOvenWords,
} from "@atlas-gourmand/site";
import type { OvenWords } from "@atlas-gourmand/site/content";
import { useJournal } from "./journalContext";
import { useContent } from "./content";

/*
 * What the previews say of the reader, as the mockup reads it: their oven in words, their
 * allergens in what a ref names. The previews themselves come with each screen's slice.
 */

/** The reader's oven, in words — the package's, with the journal's preference. */
export function useOvenWords(): OvenWords {
  return useSiteOvenWords(useJournal().prefs.oven);
}

/**
 * The reader's allergens in what a ref names, as a sentence — the package's, the breaks read from
 * the content the mockup bundles.
 */
export function useAllergyWarning(): (ref: string) => string | undefined {
  const content = useContent();
  const { allergies } = useJournal().prefs;
  const breaksOf = useCallback(
    (ref: string) => {
      const of = (r: string, depth = 0): string[] => [
        ...(content.pantry[r]?.breaks ?? []),
        ...(depth < 3
          ? (content.batches[r]?.items ?? []).flatMap((it) => of(it.ref, depth + 1))
          : []),
      ];
      return of(ref);
    },
    [content],
  );
  const warn = useAllergyWarning_(breaksOf, allergies);
  return useCallback((ref: string) => warn?.(ref), [warn]);
}
