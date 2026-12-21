import { useCallback, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { useLocation, useNavigate, useRouteLoaderData } from "react-router";
import {
  AccountBanners,
  BareHeader,
  focusHeading,
  Footer,
  Header,
  HeaderBasket,
  HeaderSearch,
  JournalMenu,
  LabelToast,
  SkipLink,
  useHrefOf,
  useSiteTranslation,
  type HeaderSearchSlot,
  type Route,
  type ScreenId,
} from "@atlas-gourmand/site";
import {
  currentSeason,
  readSearchQuery,
  SEARCH_START,
  searchQuery,
} from "@atlas-gourmand/site/search";
import { langOfPath } from "@atlas-gourmand/site/paths";
import { useDisplay } from "./display";
import { useJournal, useSession } from "./journal";
import {
  accounts,
  clearExpired,
  countLabelsWith,
  dismissNotice,
  outboxLeft,
  signOut,
} from "./session";
import { useLabelsOf, useLabelStates, useLabelToast } from "./labels";
import { routeId } from "./paths";
import { scriptLinks } from "./scripts";
import { readSearch, searchRead, type SearchRead } from "./searchData";
import { readShopping, shoppingRead, type ShoppingRead } from "./shoppingData";
import { checkLines, clearBasket, removeLine } from "./basket";
import s from "./frame.module.css";

/** Where a page's heading is: its `main`. Read in handlers and effects only. */
const mainOf = () => document.querySelector("main");

/**
 * The frame every page sits in: the skip link, the header (its menu, the language menus, the
 * display's switch, the magnifier and its search field, the basket and its drawer, the journal's
 * menu), the page, the footer, and the toast of a label earned during the visit. The journal's
 * menu offers no sign-in while the site has no account to open.
 *
 * `route` is where the language menus lead; `active`, the menu entry the page stands for — none
 * on an error page, which leads to the other language's home without being it.
 */
export function Frame({
  route,
  active,
  children,
}: {
  route: Route;
  active?: ScreenId;
  children: ReactNode;
}) {
  const [display, setDisplay] = useDisplay();
  useFocusOnNavigation();
  const query = useSearchQuery(route);
  return (
    <div className={s.frame}>
      <SkipLink main={mainOf} />
      <Header
        active={active}
        route={route}
        query={query}
        display={display}
        onDisplay={setDisplay}
        search={(slot) => <SiteSearch {...slot} />}
        basket={({ onOpen }) => <SiteBasket onOpen={onOpen} />}
        journal={({ onOpen }) => (
          <SiteJournalMenu current={JOURNAL_SCREENS.has(route.screen)} onOpen={onOpen} />
        )}
      />
      <SiteAccountBanners />
      <div className={s.page}>{children}</div>
      <Footer legal privacy />
      <SiteLabelToast />
    </div>
  );
}

/** The journal's pages: the header's icon stands filled on them. */
const JOURNAL_SCREENS = new Set<ScreenId>(["profile", "preferences", "account", "labels"]);

/**
 * The journal's menu: a dot for a label not seen yet; signed out, the sign-in — none without an API
 * (a preview) —; signed in, the account and the sign-out. Signing out with writes still waiting for
 * the API asks first: they would be lost.
 */
function SiteJournalMenu({ current, onOpen }: { current: boolean; onOpen: () => void }) {
  const { unseen } = useLabelStates();
  const { account } = useSession();
  const { t } = useSiteTranslation();
  const out = useCallback(async () => {
    if ((await outboxLeft()) && !window.confirm(t("banners.outboxLost"))) return;
    await signOut();
  }, [t]);
  return (
    <JournalMenu
      account={account}
      unseen={unseen}
      current={current}
      signIn={!!accounts}
      onOpen={onOpen}
      onSignOut={out}
    />
  );
}

/**
 * The account's banners under the header — a new address to confirm, what a merge brought, a
 * sign-out, a write the API refused — and what the session needs from the page: the labels' rules,
 * so a merge counts the ones it brought, and a session that ran out sending the reader to sign
 * in, then back where they were.
 */
function SiteAccountBanners() {
  const session = useSession();
  const labelsOf = useLabelsOf();
  const navigate = useNavigate();
  const hrefOf = useHrefOf();
  const { pathname, search } = useLocation();
  const lang = langOfPath(pathname);
  useEffect(() => countLabelsWith(labelsOf), [labelsOf]);
  useEffect(() => {
    if (!session.expired) return;
    const back = encodeURIComponent(pathname + search);
    navigate(`${hrefOf({ screen: "signin" }, lang)}?expired=1&return=${back}`);
    clearExpired();
  }, [session.expired, pathname, search, navigate, hrefOf, lang]);
  // No « Renvoyer le lien » here: a new address asks the current password again, on « Ton compte ».
  return (
    <AccountBanners account={session.account} notice={session.notice} onDismiss={dismissNotice} />
  );
}

/** A label earned during the visit, at the foot of the page; « La voir » opens « Tes étiquettes ». */
function SiteLabelToast() {
  const [label, close] = useLabelToast();
  const navigate = useNavigate();
  const hrefOf = useHrefOf();
  const lang = langOfPath(useLocation().pathname);
  if (!label) return null;
  return (
    <LabelToast
      label={label}
      onSee={() => {
        close();
        navigate(hrefOf({ screen: "labels" }, lang));
      }}
      onClose={close}
    />
  );
}

const noop = () => () => {};

/**
 * The header's basket (M07): its dot counts the journal's lines, read once hydrated; its drawer
 * dresses them from the shopping page's slice — on the shopping page, the page's own; elsewhere
 * its data, read on the drawer's first opening, once per language and visit (ADR 0017), the drawer
 * saying the list is on its way meanwhile, and a retry if it couldn't come. Checking a line,
 * removing one, emptying the list each write the journal. A change of page puts the drawer away.
 */
function SiteBasket({ onOpen }: { onOpen: () => void }) {
  const { pathname } = useLocation();
  const lang = langOfPath(pathname);
  const hrefOf = useHrefOf();
  const path = hrefOf({ screen: "shopping" }, lang);
  const own = useRouteLoaderData(routeId("shopping", lang)) as ShoppingRead | undefined;
  const [, setFetched] = useState<ShoppingRead>();
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const [journal] = useJournal();
  const shown = own ?? shoppingRead(lang);
  const read = () => {
    setFailed(false);
    readShopping(lang, path).then(setFetched, () => setFailed(true));
  };
  // A change of page puts the drawer away: a sheet opened from one of its lines is read without it.
  const [at, setAt] = useState(pathname);
  if (at !== pathname) {
    setAt(pathname);
    setOpen(false);
  }
  return (
    <>
      {/* The shopping page links its scripts' faces itself, in its head. */}
      {!own &&
        shown &&
        scriptLinks(shown.scripts).map(({ href }) => (
          <link key={href} rel="stylesheet" href={href} precedence="default" />
        ))}
      <HeaderBasket
        basket={journal.basket}
        checked={journal.checked}
        onChecked={checkLines}
        onRemove={removeLine}
        onClear={clearBasket}
        open={open}
        onOpenChange={(next) => {
          if (next && !shown) read();
          setOpen(next);
        }}
        data={shown?.data}
        failed={failed}
        onRetry={read}
        onOpen={onOpen}
      />
    </>
  );
}

/**
 * The header's search field (ADR 0017): its suggestions read from the search page's slice — on
 * the search page, the page's own, counted against its selection, a pick added to it; elsewhere
 * the search page's data, read on the field's first focus, once per language and visit, the list
 * offering « Recherche avancée » alone until it comes. Enter opens the search with the words
 * typed, in memory; without a script the form is a GET to the search page. The faces of the
 * scripts its suggestions write come with them.
 */
function SiteSearch({ onDone, onClose, autoFocus }: HeaderSearchSlot) {
  const { pathname, search } = useLocation();
  const lang = langOfPath(pathname);
  const hrefOf = useHrefOf();
  const navigate = useNavigate();
  const path = hrefOf({ screen: "search" }, lang);
  const own = useRouteLoaderData(routeId("search", lang)) as SearchRead | undefined;
  // What this language's read gave, kept outside React (`searchRead`): the state only redraws the
  // field once it comes — a read of the other language, left over from before a Back across
  // languages, never stands for this one.
  const [, setFetched] = useState<SearchRead>();
  const shown = own ?? searchRead(lang);
  const hydrated = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  // On the search page, what the address asks — read once hydrated, as the page reads it.
  const current = own && hydrated ? readSearchQuery(search, own.data) : SEARCH_START;
  const [journal] = useJournal();
  const isCooked = useCallback((id: string) => journal.cooked.some((c) => c.id === id), [journal]);
  return (
    <>
      {shown &&
        scriptLinks(shown.scripts).map(({ href }) => (
          <link key={href} rel="stylesheet" href={href} precedence="default" />
        ))}
      <HeaderSearch
        data={shown?.data}
        state={own ? current : undefined}
        isCooked={isCooked}
        // On the search page, the season its « De saison maintenant » counts with.
        season={own && hydrated ? currentSeason(new Date()) : undefined}
        onFocus={() => {
          if (!shown) readSearch(lang, path).then(setFetched, () => {});
        }}
        // On the search page the address is replaced in place, as every change of the search is.
        onSubmit={(next) =>
          navigate(
            `${path}${searchQuery(next)}`,
            own ? { replace: true, preventScrollReset: true } : {},
          )
        }
        onDone={onDone}
        onClose={onClose}
        // eslint-disable-next-line jsx-a11y/no-autofocus -- the field opens from a click on the magnifier: the focus goes where the reader asked
        autoFocus={autoFocus}
      />
    </>
  );
}

/**
 * The query the language menus keep — the search's filters, the map's view (#187), whose keys are
 * the same in both languages —, read once hydrated, since the prerendered page is the unfiltered
 * search or the world; none on any other page.
 */
function useSearchQuery(route: Route): string | undefined {
  const { search } = useLocation();
  const hydrated = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  return (route.screen === "search" || route.screen === "map") && hydrated ? search : undefined;
}

/**
 * The frame of a page that runs no script (the 404 page): what works without one — the skip
 * link (a plain anchor then), the brand, the footer.
 */
export function BareFrame({ children }: { children: ReactNode }) {
  return (
    <div className={s.frame}>
      <SkipLink main={mainOf} />
      <BareHeader />
      <div className={s.page}>{children}</div>
      <Footer legal privacy />
    </div>
  );
}

/**
 * A page that replaces the frame — the cooking mode, the whole window: no skip link (nothing
 * comes before the page, which is one landmark, its band and its heading first), no header, no
 * footer; leaving it is the page's own link. What the frame does beyond drawing still holds: the
 * reader's display on `<html>`, the focus on the heading after a client navigation.
 */
export function Frameless({ children }: { children: ReactNode }) {
  useDisplay();
  useFocusOnNavigation();
  return children;
}

/**
 * The address the frame last showed — outside React, so that a frame drawn anew (a page that
 * couldn't load, and back) still knows the reader came by navigation.
 */
let shownPath: string | undefined;

/**
 * After a client navigation, never on the first render, the new page's heading takes the focus:
 * without it the focus stays on the link followed, and nothing tells a screen reader the page
 * changed. Its title is the route's `meta`.
 */
function useFocusOnNavigation() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (shownPath !== undefined && shownPath !== pathname) focusHeading(mainOf());
    shownPath = pathname;
  }, [pathname]);
}
