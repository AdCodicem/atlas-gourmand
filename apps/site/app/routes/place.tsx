import { data } from "react-router";
import { PlacePage } from "@atlas-gourmand/site/explore";
import type { Route } from "./+types/place";
import { placePage } from "../content.server";
import { head } from "../head";
import { scriptLinks } from "../scripts";
import { useDeviceJournal } from "../journal";
import { rootData, titled, type PageHandle } from "../page";
import { exploreWords, langOfRequest } from "../words.server";

/*
 * A place's page — a detailed country, one of its regions or departments (ADR 0016), under the
 * explore page at its address in each language (`/fr/explorer/france/hauts-de-france/nord`):
 * `@atlas-gourmand/site`'s, drawn from its slice, which the loader builds at build time and the
 * page carries (ADR 0013). Only the places holding a published recipe have an address; its rungs
 * below and its cards name the published recipes alone, « fait ! » once the device keeps a stamp.
 */

/** The page is the place the loader found: the language menus lead to it in the other language. */
export const handle: PageHandle<Route.ComponentProps["loaderData"]> = {
  route: (page) => page && { screen: "place", id: page.id },
};

/** The place at this address, in the page's language, with the explore page's words. */
export function loader({ request }: Route.LoaderArgs) {
  const lang = langOfRequest(request);
  const page = placePage(new URL(request.url).pathname);
  if (!page) throw data(null, { status: 404 });
  return { ...page, words: exploreWords(lang) };
}

export const meta: Route.MetaFunction = ({ matches, loaderData }) => {
  if (!loaderData) return [];
  const { lang, slugs, words } = rootData(matches);
  const { id, data: place, jsonLd } = loaderData;
  return [
    ...scriptLinks(loaderData.scripts),
    ...head({
      route: { screen: "place", id },
      lang,
      slugs,
      // « Nord · Explorer · Atlas Gourmand »
      title: titled(`${place.name} · ${words.site.titles.explore}`),
      description: place.description,
      jsonLd,
    }),
  ];
};

export default function PlaceRoute({ loaderData }: Route.ComponentProps) {
  const [journal] = useDeviceJournal();
  return (
    <PlacePage
      key={loaderData.id}
      data={loaderData.data}
      isCooked={(id) => journal.cooked.some((c) => c.id === id)}
    />
  );
}
