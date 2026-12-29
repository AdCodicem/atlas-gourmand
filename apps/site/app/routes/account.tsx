import { AccountPage } from "@atlas-gourmand/site/account";
import type { Route } from "./+types/account";
import { head } from "../head";
import { useJournal, useSession } from "../journal";
import { useLabelStates } from "../labels";
import { useLinkRefused } from "../opening";
import { rootData, titled, type PageHandle } from "../page";
import { accounts, changed, deleted } from "../session";
import { journalWords, langOfRequest } from "../words.server";

/*
 * « Ton compte » (`/fr/carnet/compte`, `/en/journal/account`): the name and the passport photo, the
 * address, the password, Google, the export and the deletion, over the API. Prerendered signed
 * out — the page offers to open a journal —, drawn with the account once hydrated. Linking Google
 * comes back with `?error=reauthenticate` when the session is too old. Never indexed.
 */

const route = { screen: "account" } as const;

export const handle: PageHandle = { route };

export function loader({ request }: Route.LoaderArgs) {
  return { words: journalWords(langOfRequest(request)) };
}

export const meta: Route.MetaFunction = ({ matches }) => {
  const { lang, words } = rootData(matches);
  return head({ route, lang, title: titled(words.site.titles.account), indexable: false });
};

export default function AccountRoute() {
  const { account } = useSession();
  const [journal] = useJournal();
  const { earned } = useLabelStates();
  const linkRefused = useLinkRefused();
  return (
    <AccountPage
      service={accounts}
      account={account}
      journal={journal}
      earned={earned.length}
      linkRefused={linkRefused}
      onChange={changed}
      onDeleted={deleted}
    />
  );
}
