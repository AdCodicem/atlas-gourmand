import { useMemo, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import {
  CutGauge,
  cutGaugeSize,
  FAN_OFFSET_C,
  grammarOf,
  Peek,
  type PeekSheet,
} from "@atlas-gourmand/ui";
import { useJournal } from "./journalContext";
import { SHEET_NAMES } from "./origins";
import { sketchProps } from "./dishSketches";
import { useContent, type SiteContent } from "./content";
import { hrefOf } from "./routes";

/*
 * Previews — the index card a word pulls out when the reader stops on it.
 *
 * Four things have one: a foodstuff with a sheet in the encyclopedia, a utensil of the
 * encyclopedia, a gesture of the encyclopedia, and a preparation — a base recipe of the journal
 * another recipe calls for. One key finds them all (a pantry ref, a utensil or gesture id), so
 * the ingredient list, the shopping list and the running texts ask the same question the same way.
 *
 * Everything is read in the reader's language: the sheets from the content, the card's own words
 * (« Si tu n'en as pas », « Où le trouver »…) from the `site` catalog. A card is seeded by its key,
 * so it leans the same in every language.
 */

/** What a preview is written from: the content in the reader's language, and the site's words. */
export interface PeekContext {
  content: SiteContent;
  t: TFunction<"site">;
  /** One of the reader's allergens in what a ref names, said in words — or nothing */
  warn?: (ref: string) => string | undefined;
}

/** The square frame a preview gives a cut's gauge — a longer cut takes the card's full width. */
const PEEK_FRAME = 74;

/**
 * The preview of whatever answers to this key — `undefined` when nothing has a page. Its link
 * leads to that page, a sheet of the encyclopedia or a recipe of the journal — `section: "buy"`
 * opens a sheet on its addresses, what the shopping list asks for.
 */
export function peekOf(
  ref: string,
  { content, t, warn }: PeekContext,
  { section }: { section?: "buy" } = {},
): PeekSheet | undefined {
  const { lang, locale } = content;
  const lower = (text: string) => text.toLocaleLowerCase(lang);

  const ingredient = content.ingredientSheets.find((i) => i.ref === ref);
  if (ingredient)
    return {
      kind: "ingredient",
      warning: warn?.(ref),
      seed: ref,
      heading: t("peek.ingredientHeading", {
        category: lower(content.ingredientCategorySingular[ingredient.category]),
      }),
      reference: t("peek.ingredientReference", { number: ingredient.record.number }),
      name: ingredient.name,
      lang: ingredient.lang,
      native: SHEET_NAMES[ingredient.ref],
      lede: ingredient.lede,
      image: ingredient.drawing.src,
      imageAlt: ingredient.drawing.alt,
      rows: [
        ...(ingredient.peek.substitute
          ? [{ label: t("peek.substitute"), value: ingredient.peek.substitute }]
          : []),
        { label: t("peek.where"), value: ingredient.peek.where },
      ],
      href: hrefOf(
        { screen: "encyclopedia", view: { tab: "ingredients", item: ingredient.ref, section } },
        lang,
      ),
    };

  const utensil = content.utensilSheets.find((u) => u.id === ref);
  if (utensil)
    return {
      kind: "utensil",
      seed: ref,
      heading: t("peek.utensilHeading"),
      reference: t("peek.utensilReference", { number: utensil.record.number }),
      name: utensil.name,
      lang: utensil.lang,
      native: SHEET_NAMES[utensil.id],
      lede: utensil.lede,
      image: utensil.sketch.src,
      imageAlt: utensil.sketch.alt,
      rows: [
        { label: t("peek.fallback"), value: utensil.peek.fallback },
        { label: t("peek.where"), value: utensil.peek.where },
      ],
      href: hrefOf(
        { screen: "encyclopedia", view: { tab: "utensils", item: utensil.id, section } },
        lang,
      ),
    };

  const technique = content.techniqueSheets.find((t) => t.id === ref);
  if (technique) {
    const { gauge } = technique;
    // Alone in the square frame when it fits; across the card, with its dimensions, otherwise.
    const wide =
      !!gauge &&
      cutGaugeSize({ ...gauge, dimensions: false }, grammarOf(locale)).width > PEEK_FRAME;
    return {
      kind: "technique",
      seed: ref,
      heading: t("peek.techniqueHeading", {
        family: lower(content.techniqueFamilies[technique.family]),
      }),
      reference: t("peek.techniqueReference", { number: technique.record.number }),
      name: technique.name,
      lede: technique.lede,
      visual: gauge && <CutGauge {...gauge} dimensions={wide} />,
      visualWide: wide,
      imageNote: lower(technique.name),
      rows: [
        { label: t("peek.tool"), value: technique.peek.tool },
        { label: t("peek.measure"), value: technique.peek.measure },
      ],
      href: hrefOf({ screen: "encyclopedia", view: { tab: "gestures", item: technique.id } }, lang),
    };
  }

  const preparation = content.preparations.find((p) => p.ref === ref);
  const recipe = preparation && content.recipes.find((r) => r.id === preparation.recipe);
  if (preparation && recipe)
    return {
      kind: "preparation",
      warning: warn?.(ref),
      seed: ref,
      heading: t("peek.preparationHeading"),
      reference: recipe.country,
      name: recipe.title,
      lang: recipe.lang,
      native: recipe.native,
      lede: recipe.subtitle,
      ...sketchProps(recipe.id, content.locale),
      imageNote: recipe.sketch,
      rows: [
        {
          label: t("peek.time"),
          value: preparation.rest
            ? t("peek.timeThenRest", { time: recipe.time, rest: preparation.rest })
            : recipe.time,
        },
        {
          // What one batch takes, by its catalog names: the card never says more than the recipe.
          label: t("peek.inside"),
          value: preparation.batch.items
            .map((item) => item.name ?? content.pantry[item.ref]?.name ?? item.ref)
            .join(", "),
        },
        { label: t("peek.keeps"), value: preparation.keeps },
      ],
      href: hrefOf({ screen: "recipe", id: recipe.id }, lang),
    };

  return undefined;
}

/** « [[ref|texte]] » — how a text of the data cites something that has a page. */
const MARK = /\[\[([a-z0-9-]+)\|([^\]]+)\]\]/g;

/**
 * « [[oven:180]] » — an oven temperature in a step, in °C as the journal writes it (a conventional
 * oven): the page writes it for the reader's oven, 20 °C lower for a fan oven (`FAN_OFFSET_C`).
 */
const OVEN = /\[\[oven:(\d+)\]\]/g;

/** How a temperature reads — the journal's own by default, « 180 °C ». */
export type OvenWords = (celsius: number) => string;
const asWritten: OvenWords = (celsius) => `${celsius} °C`;

/** The text with its oven temperatures written for the reader's oven. */
export function ovenWords(text: string, say: OvenWords = asWritten): string {
  return text.replace(OVEN, (_whole, c: string) => say(Number(c)));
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
      return t("peek.allergy", { count: found.length, allergens: names.join(", ") });
    };
  }, [key, content, t, tp]);
}

/**
 * The text with its marks read as their plain words — where nothing opens a preview (the cooking
 * mode, the structured data) — and its oven temperatures written by `say` (the journal's own when
 * absent: the recipe as written).
 */
export function plain(text: string, say?: OvenWords): string {
  return ovenWords(text, say).replace(MARK, (_whole, _ref, words: string) => words);
}

/**
 * A text of the data with its marks turned into previews. A mark whose key has no page
 * reads as its plain words: the text never shows its brackets.
 */
export function linked(text: string, context: PeekContext, say?: OvenWords): ReactNode {
  text = ovenWords(text, say);
  const parts: ReactNode[] = [];
  let last = 0;
  for (const mark of text.matchAll(MARK)) {
    const [whole, ref, words] = mark;
    const at = mark.index ?? 0;
    const sheet = peekOf(ref, context);
    parts.push(
      text.slice(last, at),
      sheet ? (
        <Peek key={at} {...sheet}>
          {words}
        </Peek>
      ) : (
        words
      ),
    );
    last = at + whole.length;
  }
  if (last === 0) return text;
  return [...parts, text.slice(last)];
}

/**
 * The previews in the reader's language — `peekOf` and `linked` bound to the content being read
 * and the site's words: what a screen calls.
 */
export function usePeeks(): {
  peekOf: (ref: string, options?: { section?: "buy" }) => PeekSheet | undefined;
  linked: (text: string) => ReactNode;
} {
  const content = useContent();
  const { t } = useTranslation("site");
  const say = useOvenWords();
  const warn = useAllergyWarning();
  return useMemo(() => {
    const context = { content, t, warn };
    return {
      peekOf: (ref, options) => peekOf(ref, context, options),
      linked: (text) => linked(text, context, say),
    };
  }, [content, t, say, warn]);
}
