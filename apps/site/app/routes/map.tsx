import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useLocation, useNavigate, type ShouldRevalidateFunction } from "react-router";
import type { AtlasView } from "@atlas-gourmand/ui";
import { isoDate, mapViewQuery, readMapView } from "@atlas-gourmand/site";
import { MapScreen } from "@atlas-gourmand/site/map";
import type { Route } from "./+types/map";
import { mapPage } from "../content.server";
import { head } from "../head";
import { scriptLinks } from "../scripts";
import { rootData, titled, type PageHandle } from "../page";
import { recordHistory } from "../journal";
import { langOfRequest, mapWords } from "../words.server";

/*
 * The map: `@atlas-gourmand/site`'s map page, drawn from its slice, which the loader builds at
 * build time and the page carries (ADR 0013) — every published recipe's pin and row, each row a
 * link to its recipe. Its view lives in its address (`?view=k:LA`, `r:VN|hanoi`, `s:FR-59`, #187):
 * the prerendered page is the world, the address is read once hydrated — a view the map doesn't
 * know is the world —, and walking the map rewrites it in place, no entry in the history, no data
 * fetched again; its canonical stays the bare address. Its outlines aren't carried: the map draws them
 * from the file every page shares, fetched once hydrated (the root's `MapDataProvider`, ADR 0017),
 * its paper, its graticule and its pins drawn until then. Going down to a region counts once in
 * the reader's journal, for « Cartographe ».
 */

const route = { screen: "map" } as const;

export const handle: PageHandle = { route };

/** The map's slice in the page's language, and its own words. */
export function loader({ request }: Route.LoaderArgs) {
  const lang = langOfRequest(request);
  return { ...mapPage(lang), words: mapWords(lang) };
}

export const meta: Route.MetaFunction = ({ matches, loaderData }) => {
  if (!loaderData) return [];
  const { lang, words } = rootData(matches);
  return [
    // The faces of the other scripts the page writes, before anything else of its head (#62).
    ...scriptLinks(loaderData.scripts),
    ...head({
      route,
      lang,
      title: titled(words.site.titles.map),
      description: loaderData.words.map.head.lead,
    }),
  ];
};

/** A change of view is the map rewriting its address: the page keeps its data. */
export const shouldRevalidate: ShouldRevalidateFunction = ({
  currentUrl,
  nextUrl,
  defaultShouldRevalidate,
}) => currentUrl.pathname !== nextUrl.pathname && defaultShouldRevalidate;

/** Going down to a region counts once in the journal, dated: « Cartographe ». */
const onRegion = () => recordHistory({ mapRegion: isoDate() });

const noop = () => () => {};
const WORLD: AtlasView = { level: "world" };

export default function MapRoute({ loaderData }: Route.ComponentProps) {
  const { places } = loaderData.data;
  const hydrated = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  // The view shown: the world until hydrated, then what the address names.
  const [view, setView] = useState<AtlasView>(WORLD);
  // The queries this page wrote itself, not yet seen back in the address: any other change of
  // address (Back, a waypoint's link followed from here) is read. A continent has no key: its
  // address is the bare one, which this page then wrote and doesn't read back as the world.
  const written = useRef<string[]>([]);
  useEffect(() => {
    if (!hydrated) return;
    const seen = written.current.indexOf(search);
    if (seen >= 0) {
      written.current = written.current.slice(seen + 1);
      return;
    }
    written.current = [];
    setView(readMapView(search, places));
  }, [hydrated, search, places]);

  const onView = (next: AtlasView) => {
    setView(next);
    const query = mapViewQuery(next);
    if (query === search) return;
    written.current.push(query);
    navigate(`${pathname}${query}`, { replace: true, preventScrollReset: true });
  };

  return <MapScreen data={loaderData.data} onRegion={onRegion} view={view} onView={onView} />;
}
