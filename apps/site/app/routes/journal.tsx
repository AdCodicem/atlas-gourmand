import { Profile } from "@atlas-gourmand/site/journal";
import type { Route } from "./+types/journal";
import { journalPage } from "../content.server";
import { head } from "../head";
import { scriptLinks } from "../scripts";
import { useDeviceJournal, useFavoriteOf } from "../journal";
import { useLabelStates, useMarkLabelsSeen } from "../labels";
import { rootData, titled, type PageHandle } from "../page";
import { journalWords, langOfRequest } from "../words.server";

/*
 * « Ton carnet » (`/fr/carnet`, `/en/journal`): `@atlas-gourmand/site`'s journal page, prerendered
 * as a shell — the page as an empty journal draws it — and filled once hydrated from the device's
 * journal: the stamps and how many times, the labels, the favorites, the recipes to make again.
 * Never indexed: it is the reader's. No account yet (M06 slice 7): no sign-in offered, no shopping
 * lists among the figures (M07). Opened, the labels earned are seen.
 */

const route = { screen: "profile" } as const;

export const handle: PageHandle = { route };

/** The published recipes a stamp or a favorite may name, the labels, their words. */
export function loader({ request }: Route.LoaderArgs) {
  const lang = langOfRequest(request);
  return { ...journalPage(lang), words: journalWords(lang) };
}

export const meta: Route.MetaFunction = ({ matches, loaderData }) => {
  if (!loaderData) return [];
  const { lang, words } = rootData(matches);
  return [
    ...scriptLinks(loaderData.scripts),
    ...head({ route, lang, title: titled(words.site.titles.profile), indexable: false }),
  ];
};

export default function JournalRoute({ loaderData }: Route.ComponentProps) {
  const [journal] = useDeviceJournal();
  const { states } = useLabelStates();
  const favoriteOf = useFavoriteOf();
  useMarkLabelsSeen();
  return (
    <Profile
      data={loaderData.data}
      journal={journal}
      states={states}
      signIn={false}
      favoriteOf={favoriteOf}
    />
  );
}
