import { useCallback, useEffect, useSyncExternalStore } from "react";
import { useLocation, useNavigate, useRouteLoaderData } from "react-router";
import { useHrefOf, type Account, type Route } from "@atlas-gourmand/site";
import type { GoogleError } from "@atlas-gourmand/site/account";
import { langOfPath, routeOf, type SlugTable } from "@atlas-gourmand/site/paths";
import { opened } from "./session";

/*
 * What the account's pages share on the site: where a sign-in goes back to (`?return=`, a page of
 * the site, never an address of its own), the session opened then the reader sent there, and the
 * code an email's link carries, read once hydrated and taken out of the address.
 */

/** A page of the site the reader may be sent back to: `/fr/…` or `/en/…`, never another origin. */
export function returnPath(search: string): string | undefined {
  const back = new URLSearchParams(search).get("return");
  return back && /^\/(fr|en)(?:[/?#]|$)/.test(back) && !back.startsWith("//") ? back : undefined;
}

/** The page a sign-in goes back to, as a route of the site — the profile's when it names none. */
export function useReturnRoute(): Route | undefined {
  const { search } = useLocation();
  const slugs = (useRouteLoaderData("root") as { slugs?: SlugTable } | undefined)?.slugs;
  const back = returnPath(search);
  return back ? routeOf(back.split(/[?#]/)[0]!, slugs)?.route : undefined;
}

/**
 * A session opened on one of the account's pages: the device's journal merged (`opened`), then the
 * reader goes back where they were — or to « Ton carnet ».
 */
export function useOpened(): (account: Account) => void {
  const navigate = useNavigate();
  const hrefOf = useHrefOf();
  const { pathname, search } = useLocation();
  const lang = langOfPath(pathname);
  return useCallback(
    (account: Account) =>
      void opened(account).then(() =>
        navigate(returnPath(search) ?? hrefOf({ screen: "profile" }, lang), { replace: true }),
      ),
    [navigate, hrefOf, search, lang],
  );
}

const noSubscription = () => () => {};

/** Whether the page has hydrated: the prerender draws the account's pages as the shell they open on. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
}

/** The code each visit to a link's page read, by the router's key of that visit. */
const codes = new Map<string, string>();

/**
 * The code an email's link carried — the whole query (`user=…&code=…`) —, read once hydrated, then
 * taken out of the address (`replace`): `undefined` until then, `""` for a link that carried none.
 */
export function useLinkCode(): string | undefined {
  const hydrated = useHydrated();
  const { pathname, search, key } = useLocation();
  // Read once per visit, kept outside React.
  if (hydrated && !codes.has(key)) codes.set(key, search.replace(/^\?/, ""));
  const code = hydrated ? codes.get(key) : undefined;
  // The code leaves the address bar — the router keeps its visit, history's entry its state — so
  // neither a bookmark nor a shared address carries it.
  useEffect(() => {
    if (hydrated && window.location.search)
      window.history.replaceState(window.history.state, "", pathname + window.location.hash);
  }, [hydrated, pathname]);
  return code;
}

/** Why a sign-in with Google came back without a session — each visit's, read once. */
const googleErrors = new Map<string, GoogleError | undefined>();

/**
 * Why a sign-in with Google came back without a session (`?error=google`, the API's return), read
 * once hydrated — the prerender knows no query — then taken out of the address, so a reload or a
 * bookmark doesn't say it again. What the API never answers reads as nothing.
 */
export function useGoogleError(): GoogleError | undefined {
  const hydrated = useHydrated();
  const { pathname, search, hash, key } = useLocation();
  if (hydrated && !googleErrors.has(key)) {
    const error = new URLSearchParams(search).get("error");
    googleErrors.set(key, error === "google" || error === "google-unavailable" ? error : undefined);
  }
  useEffect(() => {
    if (!hydrated) return;
    const query = new URLSearchParams(window.location.search);
    if (!query.has("error")) return;
    query.delete("error");
    const rest = query.toString();
    window.history.replaceState(
      window.history.state,
      "",
      `${pathname}${rest ? `?${rest}` : ""}${hash}`,
    );
  }, [hydrated, pathname, hash]);
  return hydrated ? googleErrors.get(key) : undefined;
}
