import { websiteJsonLd } from "@atlas-gourmand/ui";
import type { Route } from "./+types/home";
import { absoluteHref, head } from "../head";
import { rootData, titled, type PageHandle } from "../page";
import s from "../page.module.css";

const route = { screen: "home" } as const;

export const handle: PageHandle = { route };

export const meta: Route.MetaFunction = ({ matches }) => {
  const { lang, words } = rootData(matches);
  // What the site is, in the page's language — `homeData`'s description.
  const description = words.site.titles.home;
  return head({
    route,
    lang,
    title: titled(words.site.titles.home),
    description,
    jsonLd: websiteJsonLd({
      name: "Atlas Gourmand",
      url: absoluteHref(route, lang),
      inLanguage: lang,
      description,
    }),
  });
};

/** The skeleton's home: its content arrives with M03. */
export default function Home() {
  return (
    <main id="contenu" className={s.page}>
      <h1 className={s.title}>Atlas Gourmand</h1>
    </main>
  );
}
