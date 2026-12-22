import { useCallback, useMemo } from "react";
import { data } from "react-router";
import {
  dietsOf,
  isoDate,
  mapViewQuery,
  recipeMapView,
  useAllergyWarning,
  useHrefOf,
  useOvenWords,
} from "@atlas-gourmand/site";
import { DietNotes, openingChoice, Recipe } from "@atlas-gourmand/site/recipe";
import type { Route } from "./+types/recipe";
import { recipePage } from "../content.server";
import { head } from "../head";
import { scriptLinks } from "../scripts";
import { toggleFavorite, useJournal, useReaderPrefs } from "../journal";
import { rootData, titled, type PageHandle } from "../page";
import { useServings } from "../servings";
import { pourRecipe } from "../basket";
import { langOfRequest, recipeWords } from "../words.server";

/*
 * A published recipe's page, at its slug in each language (`/fr/recettes/laab-moo`,
 * `/en/recipes/laab-moo`): `@atlas-gourmand/site`'s recipe screen, drawn from its slice, which the
 * loader builds at build time and the page carries (ADR 0013) — the previews of what it cites
 * included: a line's foodstuff, a utensil, a gesture, a mark whose key has a sheet or a published
 * preparation opens its `Peek`, the others read as their plain words. Its trail runs through
 * Explorer and its places that have a page, its waypoint leads to the map and its kit to the
 * conversions page. « Mettre dans la liste » pours the lines kept into the basket (M07). The reader's choice, their stamp
 * and their favorite are kept on the device (`journal.ts`), and so are the servings, in the
 * recipe's cooking session (`servings.ts`): « Je cuisine » leads to the cooking mode, which cooks
 * both. Once hydrated, the page follows « Tes préférences » (M06): a recipe the reader never chose
 * on opens with what suits their profile and says so (`DietNotes`), a recipe never cooked opens with
 * their servings, the oven's temperatures are theirs, a preview names one of their allergens first.
 * Prerendered, it is the journal's recipe as written, for every reader. The waypoint draws the outlines the page
 * carries — the dozen countries its vignette frames —: the page's script imports no map.
 */

/** The page is the recipe the loader found: the language menus lead to it in the other language. */
export const handle: PageHandle<Route.ComponentProps["loaderData"]> = {
  route: (page) => page && { screen: "recipe", id: page.id },
};

/** The recipe at this slug, in the page's language, with its own words. */
export function loader({ request, params }: Route.LoaderArgs) {
  const lang = langOfRequest(request);
  const page = recipePage(lang, params.slug);
  if (!page) throw data(null, { status: 404 });
  return { ...page, words: recipeWords(lang) };
}

export const meta: Route.MetaFunction = ({ matches, loaderData }) => {
  if (!loaderData) return [];
  const { lang, slugs } = rootData(matches);
  const { id, data: recipe, jsonLd } = loaderData;
  return [
    // The faces of the other scripts the page writes, before anything else of its head (#62).
    ...scriptLinks(loaderData.scripts),
    ...head({
      route: { screen: "recipe", id },
      lang,
      slugs,
      title: titled(recipe.card.title),
      description: recipe.page.lead,
      jsonLd,
    }),
  ];
};

export default function RecipeRoute({ loaderData }: Route.ComponentProps) {
  const { id, data: recipe, between, outlines, borders } = loaderData;
  const hrefOf = useHrefOf();
  const [journal, write] = useJournal();
  const prefs = useReaderPrefs();
  const [servings, setServings] = useServings(id, prefs?.servings ?? recipe.page.baseServings);
  const diets = useMemo(() => (prefs ? dietsOf(prefs) : []), [prefs]);
  const kept = journal.choices[id];
  // What the reader left chosen, or — never chosen — what suits their profile.
  const choice = useMemo(
    () =>
      kept ??
      (diets.length
        ? openingChoice(recipe.page, diets, undefined, recipe.pantry).choice
        : undefined),
    [kept, diets, recipe],
  );
  const onChoice = useCallback(
    (next: NonNullable<typeof kept>) => write({ kind: "choice", recipe: id, choice: next }),
    [id, write],
  );
  const ovenWords = useOvenWords(prefs?.oven);
  const breaksOf = useCallback((ref: string) => recipe.breaks[ref] ?? [], [recipe]);
  const peekWarning = useAllergyWarning(breaksOf, prefs?.allergies ?? []);
  return (
    <Recipe
      // A sister's page is another recipe: its choice and its servings are its own.
      key={id}
      data={recipe}
      outlines={outlines}
      borders={borders}
      trail={between}
      // The waypoint leads to the map framed on the recipe's place (#187).
      mapHref={
        hrefOf({ screen: "map" }, recipe.lang) +
        mapViewQuery(recipeMapView({ ...recipe.card, places: recipe.places }))
      }
      converterHref={hrefOf({ screen: "convert" }, recipe.lang)}
      stamped={journal.cooked.find((c) => c.id === id)}
      onStamp={() => write({ kind: "stamp", recipe: id, date: isoDate() })}
      choice={choice}
      onChoice={onChoice}
      servings={servings}
      onServings={setServings}
      favorite={{ pressed: journal.favorites.includes(id), onToggle: () => toggleFavorite(id) }}
      ovenWords={prefs ? ovenWords : undefined}
      peekWarning={peekWarning}
      // The lines kept, at the servings shown — a preparation by whole batches (M07).
      onAddToBasket={(items, n, base) =>
        pourRecipe(id, items, {
          groups: recipe.page.ingredients,
          pantry: recipe.pantry,
          batches: recipe.batches,
          servings: n,
          baseServings: base,
        })
      }
      dietNotes={
        prefs &&
        choice && (
          <DietNotes
            data={recipe}
            choice={choice}
            onChoice={onChoice}
            diets={diets}
            allergies={prefs.allergies}
          />
        )
      }
    />
  );
}
