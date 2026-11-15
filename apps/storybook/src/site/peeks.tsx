import type { ReactNode } from "react";
import { CutGauge, cutGaugeSize, Peek, type PeekSheet } from "@atlas-gourmand/ui";
import {
  ingredientSheets,
  INGREDIENT_CATEGORIES,
  TECHNIQUE_FAMILIES,
  techniqueSheets,
  utensilSheets,
} from "./encyclopediaData";
import { pantry, preparations, recipes } from "./data";
import { hrefOf } from "./routes";

/*
 * Previews — the index card a word pulls out when the reader stops on it.
 *
 * Four things have one: a foodstuff with a sheet in the encyclopedia, a utensil of the
 * encyclopedia, a gesture of the encyclopedia, and a preparation — a base recipe of the journal
 * another recipe calls for. One key finds them all (a pantry ref, a utensil or gesture id), so
 * the ingredient list, the shopping list and the running texts ask the same question the same way.
 */

/** The square frame a preview gives a cut's gauge — a longer cut takes the card's full width. */
const PEEK_FRAME = 74;

/**
 * The preview of whatever answers to this key — `undefined` when nothing has a page. Its link
 * leads to that page, a sheet of the encyclopedia or a recipe of the journal — `section: "buy"`
 * opens a sheet on its addresses, what the shopping list asks for.
 */
export function peekOf(ref: string, { section }: { section?: "buy" } = {}): PeekSheet | undefined {
  const ingredient = ingredientSheets.find((i) => i.ref === ref);
  if (ingredient) {
    const family = INGREDIENT_CATEGORIES[ingredient.category].replace(/s$/, "").toLowerCase();
    return {
      kind: "ingredient",
      heading: `Encyclopédie · ${family}`,
      reference: `n° ${ingredient.record.number}`,
      name: ingredient.name,
      lang: ingredient.lang,
      lede: ingredient.lede,
      image: ingredient.drawing.src,
      imageAlt: ingredient.drawing.alt,
      rows: [
        ...(ingredient.peek.substitute
          ? [{ label: "Si tu n'en as pas", value: ingredient.peek.substitute }]
          : []),
        { label: "Où le trouver", value: ingredient.peek.where },
      ],
      href: hrefOf({
        screen: "encyclopedia",
        view: { tab: "ingredients", item: ingredient.ref, section },
      }),
    };
  }

  const utensil = utensilSheets.find((u) => u.id === ref);
  if (utensil)
    return {
      kind: "utensil",
      heading: "Encyclopédie · ustensile",
      reference: `Objet n° ${utensil.record.number}`,
      name: utensil.name,
      lang: utensil.lang,
      lede: utensil.lede,
      image: utensil.sketch.src,
      imageAlt: utensil.sketch.alt,
      rows: [
        { label: "Si tu n'en as pas", value: utensil.peek.fallback },
        { label: "Où le trouver", value: utensil.peek.where },
      ],
      href: hrefOf({
        screen: "encyclopedia",
        view: { tab: "utensils", item: utensil.id, section },
      }),
    };

  const technique = techniqueSheets.find((t) => t.id === ref);
  if (technique) {
    const { gauge } = technique;
    // Alone in the square frame when it fits; across the card, with its dimensions, otherwise.
    const wide = !!gauge && cutGaugeSize({ ...gauge, dimensions: false }).width > PEEK_FRAME;
    return {
      kind: "technique",
      heading: `Encyclopédie · ${TECHNIQUE_FAMILIES[technique.family].toLowerCase()}`,
      reference: `Geste n° ${technique.record.number}`,
      name: technique.name,
      lede: technique.lede,
      visual: gauge && <CutGauge {...gauge} dimensions={wide} />,
      visualWide: wide,
      imageNote: technique.name.toLowerCase(),
      rows: [
        { label: "Outil", value: technique.peek.tool },
        { label: "Mesure", value: technique.peek.measure },
      ],
      href: hrefOf({ screen: "encyclopedia", view: { tab: "gestures", item: technique.id } }),
    };
  }

  const preparation = preparations.find((p) => p.ref === ref);
  const recipe = preparation && recipes.find((r) => r.id === preparation.recipe);
  if (preparation && recipe)
    return {
      kind: "preparation",
      heading: "Carnet · recette de base",
      reference: recipe.country,
      name: recipe.title,
      lang: recipe.lang,
      lede: recipe.subtitle,
      imageNote: recipe.sketch,
      rows: [
        {
          label: "Temps",
          value: preparation.rest ? `${recipe.time}, puis ${preparation.rest}` : recipe.time,
        },
        {
          // What one batch takes, by its catalog names: the card never says more than the recipe.
          label: "Dedans",
          value: preparation.batch.items
            .map((item) => item.name ?? pantry[item.ref]?.name ?? item.ref)
            .join(", "),
        },
        { label: "Se garde", value: preparation.keeps },
      ],
      href: hrefOf({ screen: "recipe", id: recipe.id }),
    };

  return undefined;
}

/** « [[ref|texte]] » — how a text of the data cites something that has a page. */
const MARK = /\[\[([a-z0-9-]+)\|([^\]]+)\]\]/g;

/**
 * A text of the data with its marks turned into previews. A mark whose key has no page
 * reads as its plain words: the text never shows its brackets.
 */
/** The text with its marks read as their plain words — where nothing opens a preview (the cooking mode). */
export function plain(text: string): string {
  return text.replace(MARK, (_whole, _ref, words: string) => words);
}

export function linked(text: string): ReactNode {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const mark of text.matchAll(MARK)) {
    const [whole, ref, words] = mark;
    const at = mark.index ?? 0;
    const sheet = peekOf(ref);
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
