import { data } from "react-router";
import { LabelPage } from "@atlas-gourmand/site/journal";
import type { Route } from "./+types/label";
import { labelPage } from "../content.server";
import { head } from "../head";
import { scriptLinks } from "../scripts";
import { rootData, titled, type PageHandle } from "../page";
import { labelWords, langOfRequest } from "../words.server";
import { useSession } from "../journal";
import { accounts } from "../session";

/*
 * A luggage label's public page (`/fr/etiquettes/pilon-d-or`, `/en/labels/golden-pestle`): the same
 * for every reader — the label, its picture, what it takes, the published recipes that lead there.
 * Nothing of the reader: sharing a label shares nothing of them. Indexed once the site is, titled
 * « Pilon d'or · Étiquettes · Atlas Gourmand », its description the label's lede, no JSON-LD. No
 * « Commence ton carnet » before the site opens accounts.
 */

export const handle: PageHandle<Route.ComponentProps["loaderData"]> = {
  route: (page) => page && { screen: "label", id: page.id },
};

export function loader({ request, params }: Route.LoaderArgs) {
  const lang = langOfRequest(request);
  const page = labelPage(lang, params.slug);
  if (!page) throw data(null, { status: 404 });
  return { ...page, words: labelWords(lang) };
}

export const meta: Route.MetaFunction = ({ matches, loaderData }) => {
  if (!loaderData) return [];
  const { lang, slugs } = rootData(matches);
  const { id, data: page, words } = loaderData;
  return [
    ...scriptLinks(loaderData.scripts),
    ...head({
      route: { screen: "label", id },
      lang,
      slugs,
      title: titled(`${page.label.title} · ${words.labels.public.section}`),
      description: page.label.lede,
    }),
  ];
};

export default function LabelRoute({ loaderData }: Route.ComponentProps) {
  const { account } = useSession();
  return <LabelPage key={loaderData.id} data={loaderData.data} signUp={!!accounts && !account} />;
}
