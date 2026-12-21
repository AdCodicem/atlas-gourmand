import { Form } from "react-router";
import { useTranslation } from "react-i18next";
import { Button, Input } from "@atlas-gourmand/ui";
import { useHrefOf } from "@atlas-gourmand/site";
import { Home } from "@atlas-gourmand/site/home";
import type { Route } from "./+types/home";
import { homePage } from "../content.server";
import { head } from "../head";
import { scriptLinks } from "../scripts";
import { useDeviceJournal, useFavoriteOf } from "../journal";
import { rootData, titled, type PageHandle } from "../page";
import s from "../page.module.css";
import { homeWords, langOfRequest } from "../words.server";

/*
 * The home page: `@atlas-gourmand/site`'s home, drawn from its slice, which the loader builds at
 * build time and the page carries (ADR 0013) — the hero, its figures counted from the published
 * recipes, « Dernières escales » the latest of them, then the map of the published recipes, read-only
 * on the world, its outlines the file every page shares (ADR 0017), « Ouvrir la carte » a link. The
 * hero's field is a GET form to the search page (`q`). No journal block (M06). A card says
 * « fait ! » once the device keeps its stamp.
 */

const route = { screen: "home" } as const;

export const handle: PageHandle = { route };

/** The home's slice in the page's language, its structured data and its own words. */
export function loader({ request }: Route.LoaderArgs) {
  const lang = langOfRequest(request);
  return { ...homePage(lang), words: homeWords(lang) };
}

export const meta: Route.MetaFunction = ({ matches, loaderData }) => {
  if (!loaderData) return [];
  const { lang, words } = rootData(matches);
  return [
    // The faces of the other scripts the page writes, before anything else of its head (#62).
    ...scriptLinks(loaderData.scripts),
    ...head({
      route,
      lang,
      title: titled(words.site.titles.home),
      // What the site is, in the page's language.
      description: loaderData.data.description,
      jsonLd: loaderData.jsonLd,
    }),
  ];
};

export default function HomeRoute({ loaderData }: Route.ComponentProps) {
  const [journal] = useDeviceJournal();
  const favoriteOf = useFavoriteOf();
  const { t } = useTranslation("home");
  const hrefOf = useHrefOf();
  const { lang } = loaderData.data;
  return (
    <Home
      data={loaderData.data}
      isCooked={(id) => journal.cooked.some((c) => c.id === id)}
      favoriteOf={favoriteOf}
      search={
        // A GET form to the search: the words typed in its address (`q`), with or without a script.
        <Form
          action={hrefOf({ screen: "search" }, lang)}
          method="get"
          role="search"
          className={s.heroForm}
        >
          <Input
            name="q"
            type="search"
            aria-label={t("hero.searchLabel")}
            placeholder={t("hero.searchPlaceholder")}
            style={{ flex: "1 1 200px", minWidth: 0 }}
          />
          <Button type="submit">{t("hero.explore")}</Button>
        </Form>
      }
      mapHref={hrefOf({ screen: "map" }, lang)}
    />
  );
}
