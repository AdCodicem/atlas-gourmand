import { useState } from "react";
import { Shopping } from "@atlas-gourmand/site/shopping";
import type { Route } from "./+types/shopping";
import { shoppingPage } from "../content.server";
import { head } from "../head";
import { scriptLinks } from "../scripts";
import { useJournal, useReaderPrefs } from "../journal";
import { checkLines } from "../basket";
import { rootData, titled, type PageHandle } from "../page";
import { langOfRequest, shoppingWords } from "../words.server";

/*
 * « Faire les courses » (`/fr/courses`, `/en/shopping`): `@atlas-gourmand/site`'s shopping page,
 * prerendered as a shell — no basket, the stores as the content starts them — and filled once
 * hydrated from the journal in force: the basket walked through the store the preferences name,
 * its checks and each store's arrangement written back. Its data is also what the header's drawer
 * reads on another page (`shoppingData.ts`). Reached from the drawer: no menu entry, never indexed.
 */

const route = { screen: "shopping" } as const;

export const handle: PageHandle = { route };

/** The words a basket is dressed with and the stores, in the page's language, and its own words. */
export function loader({ request }: Route.LoaderArgs) {
  const lang = langOfRequest(request);
  return { ...shoppingPage(lang), words: shoppingWords(lang) };
}

export const meta: Route.MetaFunction = ({ matches, loaderData }) => {
  if (!loaderData) return [];
  const { lang, words } = rootData(matches);
  return [
    ...scriptLinks(loaderData.scripts),
    ...head({ route, lang, title: titled(words.site.titles.shopping), indexable: false }),
  ];
};

export default function ShoppingRoute({ loaderData }: Route.ComponentProps) {
  const [journal, write] = useJournal();
  const prefs = useReaderPrefs();
  // The store picked here holds for the visit; the list opens in the preferences' (#209).
  const [picked, setPicked] = useState<string>();
  return (
    <Shopping
      data={loaderData.data}
      basket={journal.basket}
      checked={journal.checked}
      onChecked={checkLines}
      layouts={journal.layouts}
      onLayout={(layout) => write({ kind: "layout", store: layout.id, layout })}
      storeId={picked ?? prefs?.store ?? loaderData.data.stores[0]!.layout.id}
      onStore={setPicked}
    />
  );
}
