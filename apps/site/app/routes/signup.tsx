import { useHrefOf } from "@atlas-gourmand/site";
import { SignUp } from "@atlas-gourmand/site/account";
import { useLocation } from "react-router";
import { langOfPath } from "@atlas-gourmand/site/paths";
import type { Route } from "./+types/signup";
import { head } from "../head";
import { useOpened } from "../opening";
import { rootData, titled, type PageHandle } from "../page";
import { accounts } from "../session";
import { RobotCheck } from "../turnstile";
import { journalWords, langOfRequest } from "../words.server";

/*
 * Opening a journal (`/fr/inscription`, `/en/sign-up`): a name, an address, a password; the same
 * answer whatever the address — a link to confirm it waits in its inbox, and no session opens
 * before. Without an API, signing up is unavailable here. Never indexed.
 */

const route = { screen: "signup" } as const;

export const handle: PageHandle = { route };

export function loader({ request }: Route.LoaderArgs) {
  return { words: journalWords(langOfRequest(request)) };
}

export const meta: Route.MetaFunction = ({ matches }) => {
  const { lang, words } = rootData(matches);
  return head({ route, lang, title: titled(words.site.titles.signup), indexable: false });
};

export default function SignUpRoute() {
  const onOpened = useOpened();
  const hrefOf = useHrefOf();
  const lang = langOfPath(useLocation().pathname);
  return (
    <SignUp
      service={accounts}
      onOpened={onOpened}
      check={<RobotCheck />}
      privacyHref={hrefOf({ screen: "privacy" }, lang)}
    />
  );
}
