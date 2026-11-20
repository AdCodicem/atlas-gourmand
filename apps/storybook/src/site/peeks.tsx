import { useMemo, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import { CutGauge, cutGaugeSize, grammarOf, Peek, type PeekSheet } from "@atlas-gourmand/ui";
import { SHEET_NAMES } from "./origins";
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
  { content, t }: PeekContext,
  { section }: { section?: "buy" } = {},
): PeekSheet | undefined {
  const { lang, locale } = content;
  const lower = (text: string) => text.toLocaleLowerCase(lang);

  const ingredient = content.ingredientSheets.find((i) => i.ref === ref);
  if (ingredient)
    return {
      kind: "ingredient",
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
      seed: ref,
      heading: t("peek.preparationHeading"),
      reference: recipe.country,
      name: recipe.title,
      lang: recipe.lang,
      native: recipe.native,
      lede: recipe.subtitle,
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

/** The text with its marks read as their plain words — where nothing opens a preview (the cooking mode). */
export function plain(text: string): string {
  return text.replace(MARK, (_whole, _ref, words: string) => words);
}

/**
 * A text of the data with its marks turned into previews. A mark whose key has no page
 * reads as its plain words: the text never shows its brackets.
 */
export function linked(text: string, context: PeekContext): ReactNode {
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
  return useMemo(() => {
    const context = { content, t };
    return {
      peekOf: (ref, options) => peekOf(ref, context, options),
      linked: (text) => linked(text, context),
    };
  }, [content, t]);
}
