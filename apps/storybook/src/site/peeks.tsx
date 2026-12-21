import { useCallback, useMemo, type ReactNode } from "react";
import { langOf, type Locale, type PeekSheet } from "@atlas-gourmand/ui";
import {
  linkedWords,
  peekSheet,
  useAllergyWarning as useAllergyWarning_,
  useOvenWords as useSiteOvenWords,
} from "@atlas-gourmand/site";
import { peekData, type OvenWords } from "@atlas-gourmand/site/content";
import { useJournal } from "./journalContext";
import { useContent } from "./content";
import { hrefOf } from "./routes";

/*
 * Previews — the index card a word pulls out when the reader stops on it — as the mockup reads
 * them: the package's preview of a key (`peekData`, in the reader's language), drawn into its card
 * (`peekSheet`), the reader's allergens said first. The recipe's page and the sheets read theirs
 * from their slice; the shopping list, the basket and the search ask here.
 */

/** One of the reader's allergens in what a ref names, said in words — or nothing. */
type Warn = (ref: string) => string | undefined;

/**
 * The preview of whatever answers to this key — `undefined` when nothing has a page. Its link
 * leads to that page, a sheet of the encyclopedia or a recipe of the journal — `section: "buy"`
 * opens a sheet on its addresses, what the shopping list asks for.
 */
function peekOf(
  ref: string,
  locale: Locale,
  warn: Warn,
  { section }: { section?: "buy" } = {},
): PeekSheet | undefined {
  const data = peekData(ref, locale, { section });
  return data && peekSheet(data, hrefOf(data.route, langOf(locale)), warn(ref));
}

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

/**
 * The previews in the reader's language — `peekOf` and `linked` bound to the content being read,
 * the reader's oven and allergens: what a screen calls.
 */
export function usePeeks(): {
  peekOf: (ref: string, options?: { section?: "buy" }) => PeekSheet | undefined;
  linked: (text: string) => ReactNode;
} {
  const { locale } = useContent();
  const say = useOvenWords();
  const warn = useAllergyWarning();
  return useMemo(() => {
    const of = (ref: string, options?: { section?: "buy" }) => peekOf(ref, locale, warn, options);
    return { peekOf: of, linked: (text) => linkedWords(text, of, say) };
  }, [locale, say, warn]);
}
