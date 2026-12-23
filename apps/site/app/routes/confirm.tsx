import { Confirm } from "@atlas-gourmand/site/account";
import type { Route } from "./+types/confirm";
import { head } from "../head";
import { useLinkCode, useOpened } from "../opening";
import { rootData, titled, type PageHandle } from "../page";
import { accounts } from "../session";
import { RobotCheck } from "../turnstile";
import { journalWords, langOfRequest } from "../words.server";

/*
 * The address's confirmation (`/fr/connexion/confirmation`, `/en/sign-in/confirm`), which the
 * email's link opens — a sign-up's, or a new address's: the API confirms it and signs the reader in.
 * The link's code (its query) is read once hydrated and taken out of the address; the prerender
 * is the page as it opens, waiting. Never indexed.
 */

const route = { screen: "confirm" } as const;

export const handle: PageHandle = { route };

export function loader({ request }: Route.LoaderArgs) {
  return { words: journalWords(langOfRequest(request)) };
}

export const meta: Route.MetaFunction = ({ matches }) => {
  const { lang, words } = rootData(matches);
  return head({ route, lang, title: titled(words.site.titles.confirm), indexable: false });
};

/** What the page is drawn with until its link's code is read: a code, so it opens waiting. */
const WAITING = "waiting";

export default function ConfirmRoute() {
  const onOpened = useOpened();
  const code = useLinkCode();
  // Drawn anew once the code is read: the page starts from what the link carried.
  return (
    <Confirm
      key={code === undefined ? "shell" : "read"}
      service={accounts}
      onOpened={onOpened}
      code={code ?? WAITING}
      check={<RobotCheck />}
    />
  );
}
