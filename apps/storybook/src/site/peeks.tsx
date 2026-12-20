import { useMemo, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { FAN_OFFSET_C, langOf, type Locale, type PeekSheet } from "@atlas-gourmand/ui";
import { linkedWords, peekSheet } from "@atlas-gourmand/site";
import { asWritten, peekData, type OvenWords } from "@atlas-gourmand/site/content";
import { useJournal } from "./journalContext";
import { useContent } from "./content";
import { useGrammar } from "../i18n";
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

/**
 * The reader's oven, in words: a fan oven reads every temperature 20 °C lower, and says so
 * (« 160 °C, chaleur tournante »); a conventional one reads the journal's.
 */
export function useOvenWords(): OvenWords {
  const { t } = useTranslation("recipe");
  const { oven } = useJournal().prefs;
  return useMemo(
    () => (oven === "fan" ? (celsius) => t("oven.fan", { c: celsius - FAN_OFFSET_C }) : asWritten),
    [oven, t],
  );
}

/**
 * The reader's allergens in what a ref names — a foodstuff, or a preparation by what its batch
 * takes —, as a sentence: « Contient un de tes allergènes : sésame. » Nothing when none is.
 */
export function useAllergyWarning(): (ref: string) => string | undefined {
  const { t } = useTranslation("site");
  const { t: tp } = useTranslation("profile");
  const content = useContent();
  const { allergies } = useJournal().prefs;
  const grammar = useGrammar();
  const key = allergies.join("|");
  return useMemo(() => {
    const mine = key ? key.split("|") : [];
    const breaks = (ref: string, depth = 0): string[] => {
      const own = content.pantry[ref]?.breaks ?? [];
      const batch = depth < 3 ? content.batches[ref] : undefined;
      return [...own, ...(batch?.items ?? []).flatMap((it) => breaks(it.ref, depth + 1))];
    };
    return (ref) => {
      const found = [...new Set(breaks(ref).filter((b) => mine.includes(b)))];
      if (found.length === 0) return undefined;
      const names = found.map((a) =>
        tp(`prefs.allergens.${a as "no-sesame"}`).toLocaleLowerCase(content.lang),
      );
      return t("peek.allergy", { count: found.length, allergens: grammar.list(names) });
    };
  }, [key, content, t, tp, grammar]);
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
