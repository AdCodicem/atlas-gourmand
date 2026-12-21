import { data } from "react-router";
import { stampJournal, useHrefOf } from "@atlas-gourmand/site";
import { Recipe } from "@atlas-gourmand/site/recipe";
import type { Route } from "./+types/recipe";
import { recipePage } from "../content.server";
import { head } from "../head";
import { scriptLinks } from "../scripts";
import { useDeviceJournal } from "../journal";
import { rootData, titled, type PageHandle } from "../page";
import { useServings } from "../servings";
import { langOfRequest, recipeWords } from "../words.server";

/*
 * A published recipe's page, at its slug in each language (`/fr/recettes/laab-moo`,
 * `/en/recipes/laab-moo`): `@atlas-gourmand/site`'s recipe screen, drawn from its slice, which the
 * loader builds at build time and the page carries (ADR 0013) — the previews of what it cites
 * included: a line's foodstuff, a utensil, a gesture, a mark whose key has a sheet or a published
 * preparation opens its `Peek`, the others read as their plain words. Its trail runs through
 * Explorer and its places that have a page, and its waypoint leads to the map. Only what the site
 * has: no favorite (M06), no basket and no converter (M07), a conventional oven — so no vermilion
 * button. The reader's choice and their stamp are kept on the device
 * (`journal.ts`), and so are the servings, in the recipe's cooking session (`servings.ts`): « Je
 * cuisine » leads to the cooking mode, which cooks both. The waypoint draws the outlines the page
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
  const [journal, update] = useDeviceJournal();
  const [servings, setServings] = useServings(id, recipe.page.baseServings);
  return (
    <Recipe
      // A sister's page is another recipe: its choice and its servings are its own.
      key={id}
      data={recipe}
      outlines={outlines}
      borders={borders}
      trail={between}
      // The waypoint leads to the map, which opens on the world.
      mapHref={hrefOf({ screen: "map" }, recipe.lang)}
      stamped={journal.cooked.find((c) => c.id === id)}
      onStamp={() => update((j) => stampJournal(j, id))}
      choice={journal.choices[id]}
      onChoice={(choice) => update((j) => ({ ...j, choices: { ...j.choices, [id]: choice } }))}
      servings={servings}
      onServings={setServings}
    />
  );
}
