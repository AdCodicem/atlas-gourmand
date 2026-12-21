import { useMemo } from "react";
import { data } from "react-router";
import { defaultChoice } from "@atlas-gourmand/ui";
import { dietsOf, isoDate, useOvenWords } from "@atlas-gourmand/site";
import { CookingMode } from "@atlas-gourmand/site/cook";
import { openingChoice } from "@atlas-gourmand/site/recipe";
import type { Route } from "./+types/cook";
import { cookPage } from "../content.server";
import { head } from "../head";
import { scriptLinks } from "../scripts";
import { useJournal, useReaderPrefs } from "../journal";
import { rootData, titled, type PageHandle } from "../page";
import { useServings } from "../servings";
import { cookWords, langOfRequest } from "../words.server";

/*
 * A published recipe's cooking mode, under its page in each language
 * (`/fr/recettes/laab-moo/en-cuisine`, `/en/recipes/laab-moo/cook`): `@atlas-gourmand/site`'s
 * cooking mode, drawn from its slice, which the loader builds at build time and the page carries
 * (ADR 0013). It replaces the frame — no header, no footer: the whole window is the recipe, and
 * leaving it is a link back to its page. Never indexed, and no structured data: the recipe's page
 * is what a crawler reads.
 *
 * It cooks what the reader chose on the recipe's page, with the servings they set there: the
 * choice from the device's journal (`journal.ts`), the servings from the recipe's cooking session
 * (`servings.ts`), which the mode itself keeps — with the lines ready, the steps done, the timers,
 * the text size and the screen kept awake. Its stamp goes into the same journal, so the recipe's
 * page shows it — once more each time every step of a recipe already stamped is done (#107). Once
 * hydrated, it follows « Tes préférences »: a recipe never chosen on opens with what suits the
 * reader's profile, never cooked with their servings, and the temperatures are their oven's.
 */

/** The page is the recipe's cooking mode: the language menus would lead to it in the other language. */
export const handle: PageHandle<Route.ComponentProps["loaderData"]> = {
  route: (page) => page && { screen: "cook", id: page.id },
  frame: false,
};

/**
 * The recipe at this slug, as the cooking mode reads it in the page's language, with its words and
 * the scripts it writes.
 */
export function loader({ request, params }: Route.LoaderArgs) {
  const lang = langOfRequest(request);
  const page = cookPage(lang, params.slug);
  if (!page) throw data(null, { status: 404 });
  return { ...page, words: cookWords(lang) };
}

export const meta: Route.MetaFunction = ({ matches, loaderData }) => {
  if (!loaderData) return [];
  const { lang, slugs } = rootData(matches);
  const { id, data: recipe, words } = loaderData;
  return [
    // The faces of the other scripts the page writes — the dish's own name (#62).
    ...scriptLinks(loaderData.scripts),
    ...head({
      route: { screen: "cook", id },
      lang,
      slugs,
      // « Laab moo · Mode cuisine · Atlas Gourmand »: the dish, then the mode, as the band says them.
      title: titled(`${recipe.card.title} · ${words.cook.band.mode}`),
      indexable: false,
    }),
  ];
};

export default function CookRoute({ loaderData }: Route.ComponentProps) {
  const { id, data: recipe } = loaderData;
  const [journal, write] = useJournal();
  const prefs = useReaderPrefs();
  const [servings] = useServings(id, prefs?.servings ?? recipe.page.baseServings);
  const kept = journal.choices[id];
  // What the reader left chosen; never chosen, what suits their profile — the recipe as the
  // journal writes it while their preferences aren't read yet, or ask for nothing.
  const choice = useMemo(() => {
    if (kept) return kept;
    const diets = prefs ? dietsOf(prefs) : [];
    return diets.length
      ? openingChoice(recipe.page, diets, undefined, recipe.pantry).choice
      : defaultChoice(recipe.page.ingredients);
  }, [kept, prefs, recipe]);
  const ovenWords = useOvenWords(prefs?.oven);
  return (
    <CookingMode
      // A sister's cooking mode is another recipe's session.
      key={id}
      data={recipe}
      choice={choice}
      servings={servings}
      stamped={journal.cooked.find((c) => c.id === id)}
      onStamp={() => write({ kind: "stamp", recipe: id, date: isoDate() })}
      // Every step of a recipe already stamped done: cooked once more (#107).
      onCookedAgain={() => write({ kind: "stamp", recipe: id, date: isoDate(), again: true })}
      ovenWords={prefs ? ovenWords : undefined}
    />
  );
}
