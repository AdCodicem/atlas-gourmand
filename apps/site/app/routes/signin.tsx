import { useLocation } from "react-router";
import { SignIn } from "@atlas-gourmand/site/account";
import type { Route } from "./+types/signin";
import { head } from "../head";
import { useReturnRoute, useOpened } from "../opening";
import { rootData, titled, type PageHandle } from "../page";
import { accounts } from "../session";
import { journalWords, langOfRequest } from "../words.server";

/*
 * Signing in (`/fr/connexion`, `/en/sign-in`): Google, or the address and the password, over the
 * API (ADR 0019). A session opened merges the device's journal and goes back where the reader was
 * (`?return=`); a session that ran out comes here with `?expired=1`. Without an API (a preview),
 * the page says signing in is unavailable here. Never indexed.
 */

const route = { screen: "signin" } as const;

export const handle: PageHandle = { route };

export function loader({ request }: Route.LoaderArgs) {
  return { words: journalWords(langOfRequest(request)) };
}

export const meta: Route.MetaFunction = ({ matches }) => {
  const { lang, words } = rootData(matches);
  return head({ route, lang, title: titled(words.site.titles.signin), indexable: false });
};

export default function SignInRoute() {
  const onOpened = useOpened();
  const returnTo = useReturnRoute();
  const expired = new URLSearchParams(useLocation().search).has("expired");
  return <SignIn service={accounts} onOpened={onOpened} expired={expired} returnTo={returnTo} />;
}
