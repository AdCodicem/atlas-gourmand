import { Labels } from "@atlas-gourmand/site/journal";
import type { Route } from "./+types/labels";
import { journalPage } from "../content.server";
import { head, SITE_URL } from "../head";
import { scriptLinks } from "../scripts";
import { useLabelStates, useMarkLabelsSeen } from "../labels";
import { rootData, titled, type PageHandle } from "../page";
import { journalWords, langOfRequest } from "../words.server";

/*
 * « Tes étiquettes » (`/fr/carnet/etiquettes`, `/en/journal/labels`): every label of the catalog on
 * the trunk — earned, to earn with how far along, secret —, computed once hydrated from the device's
 * journal. One shown up close can be shared: its public page's link, or its image saved; one earned
 * in a store names it. Opened, the labels earned are seen. Never indexed.
 */

const route = { screen: "labels" } as const;

export const handle: PageHandle = { route };

export function loader({ request }: Route.LoaderArgs) {
  const lang = langOfRequest(request);
  return { ...journalPage(lang), words: journalWords(lang) };
}

export const meta: Route.MetaFunction = ({ matches, loaderData }) => {
  if (!loaderData) return [];
  const { lang, words } = rootData(matches);
  return [
    ...scriptLinks(loaderData.scripts),
    ...head({ route, lang, title: titled(words.site.titles.labels), indexable: false }),
  ];
};

export default function LabelsRoute({ loaderData }: Route.ComponentProps) {
  const { states } = useLabelStates();
  useMarkLabelsSeen();
  return (
    <Labels
      data={loaderData.data}
      states={states}
      origin={SITE_URL}
      storeName={(id) => loaderData.stores.find((st) => st.id === id)?.name ?? id}
    />
  );
}
