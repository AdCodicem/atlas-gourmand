import "@atlas-gourmand/tokens/index.css";
import type { ReactNode } from "react";
import { I18nextProvider } from "react-i18next";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
  useMatches,
  useRouteLoaderData,
  type ShouldRevalidateFunction,
} from "react-router";
import { LinkProvider } from "@atlas-gourmand/ui";
import { langOfPath } from "@atlas-gourmand/site/paths";
import type { Route } from "./+types/root";
import { i18nOf, type Words } from "./i18n";
import { RouterLink } from "./link";
import { ErrorPage, titled, type PageHandle } from "./page";
import { wordsOf } from "./words.server";

/**
 * The journal's icons, every page alike (`scripts/generate-icons.mjs` writes them into public/):
 * the reduced mark for a tab, the full logo for a home screen.
 */
export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.ico", sizes: "32x32" },
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
  { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
  { rel: "manifest", href: "/site.webmanifest" },
];

/**
 * Every page's words, in its language: the site's shared words and the design system's. Run at
 * build time only — the page carries them in its HTML, a client navigation fetches them with the
 * page's data, and the other language is never downloaded.
 */
export function loader({ request }: Route.LoaderArgs) {
  const lang = langOfPath(new URL(request.url).pathname);
  return { lang, words: wordsOf(lang) };
}

/**
 * The words follow the language: a client navigation into the other language loads them again,
 * one that stays in its language keeps those it has.
 */
export const shouldRevalidate: ShouldRevalidateFunction = ({
  currentUrl,
  nextUrl,
  defaultShouldRevalidate,
}) => langOfPath(currentUrl.pathname) !== langOfPath(nextUrl.pathname) || defaultShouldRevalidate;

/** A client navigation gone wrong still names its page in the tab, and asks not to be indexed. */
export const meta: Route.MetaFunction = ({ error, loaderData }) => {
  if (!error || !loaderData) return [];
  const { site } = loaderData.words;
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return [
    { title: titled(notFound ? site.notFound.title : site.error.title) },
    { name: "robots", content: "noindex" },
  ];
};

/** The words of every route on the page: the root's, and whatever a screen adds of its own. */
function useWords(): Partial<Words> {
  return Object.assign(
    {},
    ...useMatches().map((m) => (m.loaderData as { words?: Partial<Words> } | undefined)?.words),
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const lang = langOfPath(useLocation().pathname);
  // A page that needs no script (the 404 page, served at any unknown address) ships none: it
  // could only hydrate against the address it was rendered for.
  const scripts = !useMatches().some(
    (m) => (m.handle as PageHandle | undefined)?.scripts === false,
  );
  return (
    <html lang={lang}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        {scripts && <ScrollRestoration />}
        {scripts && <Scripts />}
      </body>
    </html>
  );
}

export default function App({ loaderData }: Route.ComponentProps) {
  const words = useWords();
  return (
    <I18nextProvider i18n={i18nOf(loaderData.lang, words)}>
      <LinkProvider component={RouterLink}>
        <Outlet />
      </LinkProvider>
    </I18nextProvider>
  );
}

/**
 * What a client navigation shows when it goes wrong: an address the site doesn't serve (a link
 * gone stale) or a page that couldn't load — in the page's language when its words are there.
 */
export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const data = useRouteLoaderData<typeof loader>("root");
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  if (!data) return <ErrorPage notFound={notFound} bare />;
  return (
    <I18nextProvider i18n={i18nOf(data.lang, data.words)}>
      <LinkProvider component={RouterLink}>
        <ErrorPage notFound={notFound} />
      </LinkProvider>
    </I18nextProvider>
  );
}
