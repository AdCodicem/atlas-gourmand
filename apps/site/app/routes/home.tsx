import { serializeJsonLd, websiteJsonLd } from "@atlas-gourmand/ui";
import { hrefOf } from "@atlas-gourmand/site";
import type { Route } from "./+types/home";
import { rootData, titled, type PageHandle } from "../page";
import { alternates, SITE_URL } from "../site";
import s from "../page.module.css";

export const handle: PageHandle = { route: { screen: "home" } };

export const meta: Route.MetaFunction = ({ matches }) => {
  const { lang, words } = rootData(matches);
  return [
    { title: titled(words.site.titles.home) },
    {
      "script:ld+json": JSON.parse(
        serializeJsonLd(
          websiteJsonLd({
            name: "Atlas Gourmand",
            url: `${SITE_URL}${hrefOf({ screen: "home" }, lang)}`,
            inLanguage: lang,
          }),
        ),
      ) as object,
    },
  ];
};

export const links: Route.LinksFunction = () =>
  alternates((lang) => hrefOf({ screen: "home" }, lang));

/** The skeleton's home: its content arrives with M03. */
export default function Home() {
  return (
    <main id="contenu" className={s.page}>
      <h1 className={s.title}>Atlas Gourmand</h1>
    </main>
  );
}
