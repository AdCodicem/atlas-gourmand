import { Home } from "@atlas-gourmand/site/home";
import type { Route } from "./+types/home";
import { homePage } from "../content.server";
import { head } from "../head";
import { scriptLinks } from "../scripts";
import { useDeviceJournal } from "../journal";
import { rootData, titled, type PageHandle } from "../page";
import { homeWords, langOfRequest } from "../words.server";

/*
 * The home page: `@atlas-gourmand/site`'s home, drawn from its slice, which the loader builds at
 * build time and the page carries (ADR 0013) — the hero, its figures counted from the published
 * recipes, « Dernières escales » the latest of them. Only what the site has: no search field and
 * no map (M05), no journal block (M06). A card says « cuisinée » once the device keeps its stamp.
 */

const route = { screen: "home" } as const;

export const handle: PageHandle = { route };

/** The home's slice in the page's language, its structured data and its own words. */
export function loader({ request }: Route.LoaderArgs) {
  const lang = langOfRequest(request);
  return { ...homePage(lang), words: homeWords(lang) };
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
      title: titled(words.site.titles.home),
      // What the site is, in the page's language.
      description: loaderData.data.description,
      jsonLd: loaderData.jsonLd,
    }),
  ];
};

export default function HomeRoute({ loaderData }: Route.ComponentProps) {
  const [journal] = useDeviceJournal();
  return <Home data={loaderData.data} isCooked={(id) => journal.cooked.some((c) => c.id === id)} />;
}
