import { Preferences } from "@atlas-gourmand/site/journal";
import type { Route } from "./+types/preferences";
import { head } from "../head";
import { useDisplay } from "../display";
import { useJournal, useSession, writeJournal } from "../journal";
import { accounts } from "../session";
import { rootData, titled, type PageHandle } from "../page";
import { storesOf } from "../content.server";
import { journalWords, langOfRequest } from "../words.server";

/*
 * « Tes préférences » (`/fr/carnet/preferences`, `/en/journal/preferences`): said once, followed
 * everywhere — a recipe opens with what suits, a sheet and a preview name an allergen first, the
 * search ticks the allergies, the oven is the reader's. Prerendered with the defaults, filled once
 * hydrated from the journal in force; every setting saved as it is touched — on the account signed
 * in, on the device otherwise. The
 * display's four settings are the frame's own key (`display.ts`), which the head's script reads
 * before the first paint. The measures the reader reads are the converter's first systems, and
 * « Tes courses » the store the shopping list opens in (M07). Never indexed.
 */

const route = { screen: "preferences" } as const;

export const handle: PageHandle = { route };

export function loader({ request }: Route.LoaderArgs) {
  const lang = langOfRequest(request);
  return { stores: storesOf(lang), words: journalWords(lang) };
}

export const meta: Route.MetaFunction = ({ matches }) => {
  const { lang, words } = rootData(matches);
  return head({ route, lang, title: titled(words.site.titles.preferences), indexable: false });
};

export default function PreferencesRoute({ loaderData }: Route.ComponentProps) {
  const [journal] = useJournal();
  const { account } = useSession();
  const [display, setDisplay] = useDisplay();
  return (
    <Preferences
      signedIn={!!account}
      account={!!accounts}
      prefs={journal.prefs}
      onPrefs={(prefs) => writeJournal({ kind: "prefs", prefs })}
      display={display}
      onDisplay={setDisplay}
      measures
      stores={loaderData.stores}
    />
  );
}
