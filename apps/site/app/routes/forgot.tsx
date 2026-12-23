import { Forgot } from "@atlas-gourmand/site/account";
import type { Route } from "./+types/forgot";
import { head } from "../head";
import { rootData, titled, type PageHandle } from "../page";
import { accounts } from "../session";
import { RobotCheck } from "../turnstile";
import { journalWords, langOfRequest } from "../words.server";

/*
 * The forgotten password (`/fr/connexion/mot-de-passe`, `/en/sign-in/password`): the same answer
 * whatever the address — « Si un carnet existe à cette adresse, le lien y est ». Never indexed.
 */

const route = { screen: "forgot" } as const;

export const handle: PageHandle = { route };

export function loader({ request }: Route.LoaderArgs) {
  return { words: journalWords(langOfRequest(request)) };
}

export const meta: Route.MetaFunction = ({ matches }) => {
  const { lang, words } = rootData(matches);
  return head({ route, lang, title: titled(words.site.titles.forgot), indexable: false });
};

export default function ForgotRoute() {
  return <Forgot service={accounts} check={<RobotCheck />} />;
}
