import { isoDate } from "@atlas-gourmand/site";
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
 * link to its recipe. The page opens on the world; its outlines aren't carried: the map draws them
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

/** Going down to a region counts once in the journal, dated: « Cartographe ». */
const onRegion = () => recordHistory((h) => (h.mapRegion ? h : { ...h, mapRegion: isoDate() }));

export default function MapRoute({ loaderData }: Route.ComponentProps) {
  return <MapScreen data={loaderData.data} onRegion={onRegion} />;
}
