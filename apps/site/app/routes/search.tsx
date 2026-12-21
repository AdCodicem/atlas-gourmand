import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useLocation, useNavigate, type ShouldRevalidateFunction } from "react-router";
import {
  currentSeason,
  readSearchQuery,
  Search,
  SEARCH_START,
  searchQuery,
  searchStructures,
  type SearchState,
} from "@atlas-gourmand/site/search";
import type { Route } from "./+types/search";
import { searchPage } from "../content.server";
import { head } from "../head";
import { scriptLinks } from "../scripts";
import { useDeviceJournal, useFavoriteOf, useReaderPrefs } from "../journal";
import { rootData, titled, type PageHandle } from "../page";
import { langOfRequest, searchWords } from "../words.server";

/*
 * The faceted search (`/fr/recherche`, `/en/search`): `@atlas-gourmand/site`'s search, drawn from
 * its slice — the published recipes, the sheets of the three tabs citing them alone —, which the
 * loader builds at build time and the page carries (ADR 0013). Its filters live in its address
 * (`?with=egg&place=k:FR&q=fromage`, `searchQuery`): the prerendered page is the unfiltered search,
 * the query is read once hydrated, and every change rewrites the address in place — no entry in
 * the history, no data fetched again —, so a reload, a bookmark or a shared link opens the same
 * search. Never indexed, whatever the switch says: its HTML can't follow its query, and a filtered
 * search is no landing page. « Ton carnet » reads the device's journal, « De saison maintenant »
 * today's date in the reader's hemisphere, both once hydrated; the reader's allergies the search
 * knows are ticked as filters as their preferences are read (the reader can untick them), and its
 * cards carry the bookmark that keeps a favorite.
 */

/** The allergies and « sans » the search knows as filters — what a reader's profile ticks. */
const SEARCH_ALLERGIES = new Set<string>([
  ...searchStructures.values.diet,
  ...searchStructures.values.allergy,
]);

/** A search with the reader's allergies it knows ticked too. */
function withAllergies(state: SearchState, allergies: readonly string[]): SearchState {
  const known = allergies.filter((a) => SEARCH_ALLERGIES.has(a));
  const diet = state.sel.diet ?? [];
  if (known.every((a) => diet.includes(a))) return state;
  return { ...state, sel: { ...state.sel, diet: [...new Set([...diet, ...known])] } };
}

const route = { screen: "search" } as const;

export const handle: PageHandle = { route };

/** The search's slice in the page's language, with its words and the encyclopedia's. */
export function loader({ request }: Route.LoaderArgs) {
  const lang = langOfRequest(request);
  return { ...searchPage(lang), words: searchWords(lang) };
}

/** A change of query is the search rewriting its address: the page keeps its data. */
export const shouldRevalidate: ShouldRevalidateFunction = ({
  currentUrl,
  nextUrl,
  defaultShouldRevalidate,
}) => currentUrl.pathname !== nextUrl.pathname && defaultShouldRevalidate;

export const meta: Route.MetaFunction = ({ matches, loaderData }) => {
  if (!loaderData) return [];
  const { lang, words } = rootData(matches);
  return [
    // The faces of the other scripts the page writes, before anything else of its head (#62).
    ...scriptLinks(loaderData.scripts),
    // Its canonical is its address without the query; no description, no structured data.
    ...head({ route, lang, title: titled(words.site.titles.search), indexable: false }),
  ];
};

const noop = () => () => {};

/** Whether the page has hydrated: `false` in the prerender and the render that hydrates it. */
function useHydrated() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}

export default function SearchRoute({ loaderData }: Route.ComponentProps) {
  const { data } = loaderData;
  const hydrated = useHydrated();
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const [journal] = useDeviceJournal();
  const isCooked = useCallback((id: string) => journal.cooked.some((c) => c.id === id), [journal]);
  const prefs = useReaderPrefs();
  const favoriteOf = useFavoriteOf();
  // The allergies already ticked for: a change of them ticks them again, an untick holds.
  const allergiesKey = prefs?.allergies.join("|");
  const ticked = useRef<string>(undefined);

  // The search shown: the unfiltered one until hydrated, then what the address asks.
  const [state, setState] = useState<SearchState>(SEARCH_START);
  // The queries this page wrote itself, not yet seen back in the address: a change of address
  // that isn't one of them came from elsewhere (a suggestion of the header, Back), and is read.
  const written = useRef<string[]>([]);
  useEffect(() => {
    if (!hydrated) return;
    const seen = written.current.indexOf(search);
    if (seen >= 0) {
      written.current = written.current.slice(seen + 1);
      return;
    }
    written.current = [];
    const read = readSearchQuery(search, data);
    let next = read;
    if (allergiesKey !== undefined && ticked.current !== allergiesKey) {
      ticked.current = allergiesKey;
      next = withAllergies(read, prefs?.allergies ?? []);
    }
    setState(next);
    if (next !== read) {
      const query = searchQuery(next);
      written.current.push(query);
      navigate(`${pathname}${query}`, { replace: true, preventScrollReset: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the allergies are read with the address
  }, [hydrated, search, data, allergiesKey]);

  const onState = (change: (cur: SearchState) => SearchState) => {
    const next = change(state);
    setState(next);
    const query = searchQuery(next);
    if (query === search) return;
    written.current.push(query);
    navigate(`${pathname}${query}`, { replace: true, preventScrollReset: true });
  };

  return (
    <Search
      data={data}
      state={state}
      onState={onState}
      isCooked={isCooked}
      season={prefs ? currentSeason(new Date(), prefs.hemisphere) : undefined}
      favoriteOf={favoriteOf}
    />
  );
}
