import { Explore } from "@atlas-gourmand/site/explore";
import type { Route } from "./+types/explore";
import { explorePage } from "../content.server";
import { head } from "../head";
import { scriptLinks } from "../scripts";
import { useDeviceJournal } from "../journal";
import { rootData, titled, type PageHandle } from "../page";
import { exploreWords, langOfRequest } from "../words.server";

/*
 * The explore page: `@atlas-gourmand/site`'s, drawn from its slice, which the loader builds at
 * build time and the page carries (ADR 0013) — the zones' filter, the passport (one badge per
 * country holding a published recipe) and the detailed countries' places. A badge is explored,
 * with its count, once the device's journal keeps a stamp of one of its recipes — read once
 * hydrated: the prerendered page shows every badge « à explorer » (M06 reads the account's).
 */

const route = { screen: "explore" } as const;

export const handle: PageHandle = { route };

/** The explore page's slice in the page's language, and its own words. */
export function loader({ request }: Route.LoaderArgs) {
  const lang = langOfRequest(request);
  return { ...explorePage(lang), words: exploreWords(lang) };
}

export const meta: Route.MetaFunction = ({ matches, loaderData }) => {
  if (!loaderData) return [];
  const { lang, words } = rootData(matches);
  return [
    ...scriptLinks(loaderData.scripts),
    ...head({
      route,
      lang,
      title: titled(words.site.titles.explore),
      description: loaderData.words.explore.head.lead,
    }),
  ];
};

export default function ExploreRoute({ loaderData }: Route.ComponentProps) {
  const [journal] = useDeviceJournal();
  return (
    <Explore data={loaderData.data} isCooked={(id) => journal.cooked.some((c) => c.id === id)} />
  );
}
