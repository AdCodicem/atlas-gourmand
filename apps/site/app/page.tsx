import { useMatches, type MetaDescriptor } from "react-router";
import { Link } from "@atlas-gourmand/ui";
import {
  hrefOf,
  useSiteTranslation,
  type Lang,
  type Route,
  type SiteCatalog,
} from "@atlas-gourmand/site";
import { head } from "./head";
import s from "./page.module.css";

/** What a route module says of its page (`export const handle`). */
export interface PageHandle {
  /** The page it renders — the header marks its entry, the language menus link it in the other language */
  route?: Route;
  /**
   * `false`: the page ships no script, it needs none (the 404 page) — the frame then keeps only
   * what works without one: the brand, the skip link, the footer
   */
  scripts?: false;
}

/** What the routes on the page say of it, the deepest one last. */
export function usePageHandle(): PageHandle {
  return Object.assign({}, ...useMatches().map((m) => m.handle as PageHandle | undefined));
}

/** The menu's entries that wait for their milestone: a heading and a line, nothing else yet. */
export type WaitingScreen = keyof SiteCatalog["waiting"];

/** The site's name, after a page's own in its title (« Carte · Atlas Gourmand »). */
const SITE_NAME = "Atlas Gourmand";

/** A page's `<title>`: its own words, then the site's name. */
export const titled = (own: string) => `${own} · ${SITE_NAME}`;

/** The root's data, as a route's `meta` finds it among its matches. */
interface RootData {
  lang: Lang;
  words: { site: SiteCatalog };
}

/** The page's language and the site's words, for a route's `meta`. */
export function rootData(matches: ReadonlyArray<{ id: string; loaderData?: unknown } | undefined>) {
  return matches.find((m) => m?.id === "root")?.loaderData as RootData;
}

/** A waiting page's `<head>`: its title, its links, and no indexing whatever the site says. */
export function waitingMeta(
  screen: WaitingScreen,
  matches: Parameters<typeof rootData>[0],
): MetaDescriptor[] {
  const { lang, words } = rootData(matches);
  return head({
    route: { screen } as Route,
    lang,
    title: titled(words.site.menu[screen]),
    indexable: false,
  });
}

/**
 * A menu entry's real address, before its screen exists: its heading — the menu's word — and one
 * line in the journal's voice. Its milestone replaces it.
 */
export function WaitingPage({ screen }: { screen: WaitingScreen }) {
  const { t } = useSiteTranslation();
  return (
    <main id="contenu" className={s.page}>
      <h1 className={s.title}>{t(`menu.${screen}`)}</h1>
      <p className={s.lead}>{t(`waiting.${screen}`)}</p>
    </main>
  );
}

/**
 * A client navigation gone wrong: an address the site doesn't serve, or a page that couldn't load.
 * `bare`: the page's words never came, only the status is shown.
 */
export function ErrorPage({ notFound, bare }: { notFound: boolean; bare?: boolean }) {
  if (bare)
    return (
      <main id="contenu" className={s.page}>
        <h1 className={s.title}>{notFound ? 404 : 500}</h1>
      </main>
    );
  return <ErrorWords notFound={notFound} />;
}

function ErrorWords({ notFound }: { notFound: boolean }) {
  const { t, lang } = useSiteTranslation();
  return (
    <main id="contenu" className={s.page}>
      <h1 className={s.title}>{notFound ? t("notFound.title") : t("error.title")}</h1>
      <p className={s.lead}>{notFound ? t("notFound.text") : t("error.text")}</p>
      {notFound && (
        <Link className={s.home} href={hrefOf({ screen: "home" }, lang)}>
          {t("notFound.home")}
        </Link>
      )}
    </main>
  );
}
