import { data } from "react-router";
import { EncyclopediaIndex } from "@atlas-gourmand/site/encyclopedia";
import type { Route } from "./+types/encyclopedia";
import { encyclopediaTab } from "../content.server";
import { head } from "../head";
import { scriptLinks } from "../scripts";
import { rootData, titled, type PageHandle } from "../page";
import { tabOfPath } from "../paths";
import { encyclopediaWords, langOfRequest } from "../words.server";

/*
 * A tab of the encyclopedia (`/fr/encyclopedie/ingredients`, `/en/encyclopedia/techniques`):
 * `@atlas-gourmand/site`'s index, drawn from its slice, which the loader builds at build time and
 * the page carries (ADR 0013) — the tabs, the filter by category and the tiles, or the gestures'
 * anchors, the cuts' comparison plate and a section per action. The encyclopedia itself is no
 * page: the host answers it with the ingredients' tab, and every link writes a tab's address.
 */

/** The page is the tab the loader read: the language menus lead to it in the other language. */
export const handle: PageHandle<Route.ComponentProps["loaderData"]> = {
  route: (page) => page && { screen: "encyclopedia", view: { tab: page.data.tab } },
};

/** The tab at this address, in the page's language, with the encyclopedia's words. */
export function loader({ request }: Route.LoaderArgs) {
  const lang = langOfRequest(request);
  const tab = tabOfPath(new URL(request.url).pathname, lang);
  if (!tab) throw data(null, { status: 404 });
  return { ...encyclopediaTab(tab, lang), words: encyclopediaWords(lang) };
}

export const meta: Route.MetaFunction = ({ matches, loaderData }) => {
  if (!loaderData) return [];
  const { lang } = rootData(matches);
  const { data: index, jsonLd, words } = loaderData;
  return [
    // The faces of the other scripts the page writes, before anything else of its head (#62).
    ...scriptLinks(loaderData.scripts),
    ...head({
      route: { screen: "encyclopedia", view: { tab: index.tab } },
      lang,
      title: titled(`${index.tabName} · ${index.encyclopedia}`),
      description: words.encyclopedia.index.descriptions[index.tab],
      jsonLd,
    }),
  ];
};

export default function EncyclopediaRoute({ loaderData }: Route.ComponentProps) {
  return <EncyclopediaIndex data={loaderData.data} />;
}
