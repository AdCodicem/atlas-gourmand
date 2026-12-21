import { Preferences } from "@atlas-gourmand/site/journal";
import type { Route } from "./+types/preferences";
import { head } from "../head";
import { useDisplay } from "../display";
import { updateJournal, useDeviceJournal } from "../journal";
import { rootData, titled, type PageHandle } from "../page";
import { journalWords, langOfRequest } from "../words.server";

/*
 * « Tes préférences » (`/fr/carnet/preferences`, `/en/journal/preferences`): said once, followed
 * everywhere — a recipe opens with what suits, a sheet and a preview name an allergen first, the
 * search ticks the allergies, the oven is the reader's. Prerendered with the defaults, filled once
 * hydrated from the device's journal; every setting saved on the device as it is touched. The
 * display's four settings are the frame's own key (`display.ts`), which the head's script reads
 * before the first paint. No store and no measures before the shopping list (M07). Never indexed.
 */

const route = { screen: "preferences" } as const;

export const handle: PageHandle = { route };

export function loader({ request }: Route.LoaderArgs) {
  return { words: journalWords(langOfRequest(request)) };
}

export const meta: Route.MetaFunction = ({ matches }) => {
  const { lang, words } = rootData(matches);
  return head({ route, lang, title: titled(words.site.titles.preferences), indexable: false });
};

export default function PreferencesRoute() {
  const [journal] = useDeviceJournal();
  const [display, setDisplay] = useDisplay();
  return (
    <Preferences
      signedIn={false}
      account={false}
      prefs={journal.prefs}
      onPrefs={(prefs) => updateJournal((j) => ({ ...j, prefs }))}
      display={display}
      onDisplay={setDisplay}
    />
  );
}
