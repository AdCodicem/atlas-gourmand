import "@atlas-gourmand/tokens/index.css";
import displayFace from "@fontsource-variable/lora/files/lora-latin-wght-normal.woff2?url";
import bodyFace from "@fontsource/be-vietnam-pro/files/be-vietnam-pro-latin-400-normal.woff2?url";
import bodyFaceMedium from "@fontsource/be-vietnam-pro/files/be-vietnam-pro-latin-500-normal.woff2?url";
import worldMapFile from "@atlas-gourmand/ui/world-map.json?url";
import subdivisionsFile from "@atlas-gourmand/ui/subdivisions.json?url";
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
import { LinkProvider, MapDataProvider } from "@atlas-gourmand/ui";
import { SlugsProvider } from "@atlas-gourmand/site";
import { langOfPath } from "@atlas-gourmand/site/paths";
import type { Route } from "./+types/root";
import { i18nOf, type Words } from "./i18n";
import { RouterLink } from "./link";
import { DISPLAY_SCRIPT } from "./display";
import { BareFrame, Frame, Frameless } from "./frame";
import { ErrorPage, titled, usePageHandle } from "./page";
import { journalLabels, publishedSlugs } from "./content.server";
import { langOfRequest, wordsOf } from "./words.server";

/**
 * The journal's icons, every page alike (`scripts/generate-icons.mjs` writes them into public/):
 * the reduced mark for a tab, the full logo for a home screen. Then the faces every page shows
 * first, in Latin script: Lora (the headings, every weight in one file) and Be Vietnam Pro (the
 * text and the menu), fetched with the page rather than once its CSS is read — the same files
 * the tokens' `@font-face` name, so nothing is downloaded twice.
 */
export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.ico", sizes: "32x32" },
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
  { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
  { rel: "manifest", href: "/site.webmanifest" },
  ...[displayFace, bodyFace, bodyFaceMedium].map((href) => ({
    rel: "preload",
    href,
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous" as const,
  })),
];

/**
 * Every page's words, in its language: the site's shared words and the design system's. Run at
 * build time only — the page carries them in its HTML, a client navigation fetches them with the
 * page's data, and the other language is never downloaded. With them, the published recipes'
 * slugs in every language, which every link to a recipe and the language menus are written with,
 * and the luggage labels — their words and what their rules read —, which the header's dot and the
 * toast compute against the device's journal once hydrated.
 */
export function loader({ request }: Route.LoaderArgs) {
  const lang = langOfRequest(request);
  return { lang, words: wordsOf(lang), slugs: publishedSlugs(), labels: journalLabels(lang) };
}

/**
 * The words follow the language: a client navigation into the other language loads them again,
 * one that stays in its language keeps those it has — and a change of query alone, the search
 * rewriting its address, fetches nothing.
 */
export const shouldRevalidate: ShouldRevalidateFunction = ({
  currentUrl,
  nextUrl,
  defaultShouldRevalidate,
}) =>
  langOfPath(currentUrl.pathname) !== langOfPath(nextUrl.pathname) ||
  (defaultShouldRevalidate && currentUrl.pathname !== nextUrl.pathname);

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
  const scripts = usePageHandle().scripts !== false;
  return (
    // The head's script writes the reader's display on <html> before React hydrates it.
    <html lang={lang} suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* Before the first paint, the 404 page included: no flash of the journal as drawn. */}
        <script dangerouslySetInnerHTML={{ __html: DISPLAY_SCRIPT }} />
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
  const { route, scripts, frame } = usePageHandle();
  return (
    <I18nextProvider i18n={i18nOf(loaderData.lang, words)}>
      <LinkProvider component={RouterLink}>
        <SlugsProvider slugs={loaderData.slugs}>
          <MapData>
            {scripts === false ? (
              <BareFrame>
                <Outlet />
              </BareFrame>
            ) : frame === false ? (
              <Frameless>
                <Outlet />
              </Frameless>
            ) : (
              <Frame route={route ?? HOME} active={route?.screen}>
                <Outlet />
              </Frame>
            )}
          </MapData>
        </SlugsProvider>
      </LinkProvider>
    </I18nextProvider>
  );
}

/**
 * What several pages share, loaded once hydrated (ADR 0017): the world's outlines and France's
 * subdivisions are files the build hashes under `/assets/` — their addresses alone reach the
 * script —, which the first map drawing from a registry fetches, once per visit.
 */
function MapData({ children }: { children: ReactNode }) {
  return (
    <MapDataProvider worldMap={worldMapFile} subdivisions={subdivisionsFile}>
      {children}
    </MapDataProvider>
  );
}

/** Where a page that names none stands: the language menus lead to the other language's home. */
const HOME = { screen: "home" } as const;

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
        <SlugsProvider slugs={data.slugs}>
          <MapData>
            <Frame route={HOME}>
              <ErrorPage notFound={notFound} />
            </Frame>
          </MapData>
        </SlugsProvider>
      </LinkProvider>
    </I18nextProvider>
  );
}
