import { Reset } from "@atlas-gourmand/site/account";
import type { Route } from "./+types/reset";
import { head } from "../head";
import { useLinkCode, useOpened } from "../opening";
import { rootData, titled, type PageHandle } from "../page";
import { accounts } from "../session";
import { journalWords, langOfRequest } from "../words.server";

/*
 * The new password (`/fr/connexion/nouveau-mot-de-passe`, `/en/sign-in/new-password`), which the
 * email's link opens: the password set signs the reader in and ends every other session.
 * The link's code (its query) is read once hydrated and taken out of the address; the prerender
 * is the page as it opens, waiting. Never indexed.
 */

const route = { screen: "reset" } as const;

export const handle: PageHandle = { route };

export function loader({ request }: Route.LoaderArgs) {
  return { words: journalWords(langOfRequest(request)) };
}

export const meta: Route.MetaFunction = ({ matches }) => {
  const { lang, words } = rootData(matches);
  return head({ route, lang, title: titled(words.site.titles.reset), indexable: false });
};

/** What the page is drawn with until its link's code is read: a code, so it opens waiting. */
const WAITING = "waiting";

export default function ResetRoute() {
  const onOpened = useOpened();
  const code = useLinkCode();
  // Drawn anew once the code is read: the page starts from what the link carried.
  return (
    <Reset
      key={code === undefined ? "shell" : "read"}
      service={accounts}
      onOpened={onOpened}
      code={code ?? WAITING}
    />
  );
}
