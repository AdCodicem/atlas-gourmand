import { serializeJsonLd, websiteJsonLd } from "@atlas-gourmand/ui";
import { useLocation } from "react-router";
import type { Route } from "./+types/home";
import { langOf } from "../paths";
import { alternates, SITE_URL } from "../site";

export const meta: Route.MetaFunction = ({ location }) => {
  const lang = langOf(location.pathname);
  return [
    { title: "Atlas Gourmand" },
    {
      "script:ld+json": JSON.parse(
        serializeJsonLd(
          websiteJsonLd({ name: "Atlas Gourmand", url: `${SITE_URL}/${lang}/`, inLanguage: lang }),
        ),
      ) as object,
    },
  ];
};

export const links: Route.LinksFunction = () => alternates((lang) => `/${lang}/`);

/** The skeleton's home: the screens arrive with the roadmap's milestones. */
export default function Home() {
  const lang = langOf(useLocation().pathname);
  return (
    <main>
      <h1>Atlas Gourmand</h1>
      <nav>
        <a href="/fr/" hrefLang="fr" aria-current={lang === "fr" ? "page" : undefined}>
          FR
        </a>{" "}
        <a href="/en/" hrefLang="en" aria-current={lang === "en" ? "page" : undefined}>
          EN
        </a>
      </nav>
    </main>
  );
}
