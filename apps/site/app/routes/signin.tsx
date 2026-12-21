import { useLocation } from "react-router";
import { SignIn } from "@atlas-gourmand/site/account";
import type { Route } from "./+types/signin";
import { head } from "../head";
import { useGoogleError, useHydrated, useOpened, useReturnRoute } from "../opening";
import { rootData, titled, type PageHandle } from "../page";
import { accounts } from "../session";
import { journalWords, langOfRequest } from "../words.server";

/*
 * Signing in (`/fr/connexion`, `/en/sign-in`): Google, or the address and the password, over the
 * API (ADR 0019). A session opened merges the device's journal and goes back where the reader was
 * (`?return=`); a session that ran out comes here with `?expired=1`, a sign-in with Google that
 * came back without a session with `?error=google` (or `google-unavailable`), said, then taken out
 * of the address. Without an API (a preview),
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
  // Read once hydrated: the prerender, the same for every reader, knows no query.
  const hydrated = useHydrated();
  const { search } = useLocation();
  const expired = hydrated && new URLSearchParams(search).has("expired");
  const googleError = useGoogleError();
  return (
    <SignIn
      service={accounts}
      onOpened={onOpened}
      expired={expired}
      returnTo={returnTo}
      googleError={googleError}
    />
  );
}
