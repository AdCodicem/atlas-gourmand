import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  IconAccessible,
  IconAdjustmentsHorizontal,
  IconCheck,
  IconChevronDown,
  IconLanguage,
  IconMenu2,
  IconSearch,
  IconX,
} from "@tabler/icons-react";
import { ShoppingBasket } from "lucide-react";
import {
  BasketButton,
  BrandMark,
  DEFAULT_DISPLAY,
  isFullyAccessible,
  LANGS,
  type DisplayPrefs,
  type Lang,
} from "@atlas-gourmand/ui";
import { LANGUAGE_NAMES, useLang } from "../i18n";
import { Icon } from "../icons";
import { hrefOf, SiteLink, useHref, type Route } from "./routes";
import s from "./site.module.css";

// « shopping » has no menu entry: the shopping page is reached from the basket's drawer;
// « cook », the cooking mode, from the recipe's « Je cuisine » — it replaces the whole page.
export type ScreenId =
  | "home"
  | "recipe"
  | "cook"
  | "map"
  | "explore"
  | "encyclopedia"
  | "search"
  | "convert"
  | "profile"
  | "preferences"
  | "account"
  | "labels"
  | "label"
  | "signin"
  | "forgot"
  | "reset"
  | "signup"
  | "shopping";

/** A screen the menu leads to — a recipe, the cooking mode and a label are reached from their pages. */
type MenuScreen = Exclude<ScreenId, "recipe" | "cook" | "label">;

const ITEMS = [
  "home",
  "map",
  "explore",
  "encyclopedia",
  // no « Recherche »: the magnifier is the way in, its field ending on « Recherche avancée »
  "convert",
  // no « Ton carnet »: the header's journal icon is the way in, beside the basket
] as const satisfies MenuScreen[];

/** The magnifier that unfolds the header's search field. */
const SEARCH_TOGGLE_ID = "ag-search-toggle";

/** The id of the basket's drawer, which the basket button controls. */
export const BASKET_DRAWER_ID = "ag-basket-drawer";

/** How the header asks for its search field: where it goes, and what to do once it has served. */
export interface HeaderSearchSlot {
  /** The field has served — a pick, Enter: put it away */
  onDone: () => void;
  /** Folds the field back into the magnifier (wide screens only) */
  onClose?: () => void;
  autoFocus?: boolean;
}

export function Header({
  active,
  route,
  basketCount,
  basketOpen,
  onBasket,
  search,
  journal,
  display,
  onDisplay,
}: {
  active: ScreenId;
  /** The page shown — the language switcher leads to the same page in the other language */
  route: Route;
  /** Lines in the shopping list — the basket's dot */
  basketCount: number;
  basketOpen: boolean;
  /** The basket was pressed: the list's drawer opens over whatever page is shown */
  onBasket: () => void;
  /** The search field, laid over the links from the magnifier, and at the head of the burger menu */
  search: (slot: HeaderSearchSlot) => ReactNode;
  /**
   * The journal's icon and its menu, beside the basket — at every width, never in the burger.
   * `onOpen`: its menu opens, the burger's and the search field fold away.
   */
  journal: (slot: { onOpen: () => void }) => ReactNode;
  /** The accessible display's four settings — the switch turns them all on, or all off */
  display: DisplayPrefs;
  onDisplay: (prefs: DisplayPrefs) => void;
}) {
  const { t } = useTranslation();
  const href = useHref();
  // All four on: pressed; some of them (set in the profile): half-pressed. A press turns them all
  // on, or all off once they all are.
  const allOn = isFullyAccessible(display);
  const someOn = Object.values(display).some(Boolean);
  const displayPressed = allOn ? true : someOn ? ("mixed" as const) : false;
  const flipDisplay = () =>
    onDisplay(
      allOn
        ? DEFAULT_DISPLAY
        : { highContrast: true, plainPaper: true, reducedMotion: true, readableHand: true },
    );
  const [open, setOpen] = useState(false);
  // Wide screens: the magnifier unfolds the field over the links, the header keeps its width.
  // « returning »: the field was closed from itself, so the magnifier takes the focus back.
  const [searchMode, setSearchMode] = useState<"closed" | "open" | "returning">("closed");
  const searching = searchMode === "open";
  // Back where the reader was, once the field has gone: the magnifier focuses itself in the
  // commit that mounts it, never from a timer — a deferred frame (throttled in a background tab)
  // could land after a navigation and steal the new heading's focus. Stable, so it runs once.
  const focusOnMount = useCallback((el: HTMLButtonElement | null) => el?.focus(), []);
  const closeSearch = () => setSearchMode("returning");
  /** The field has served (a pick, Enter): it folds away, the focus goes with the navigation. */
  const doneSearching = () => setSearchMode("closed");

  // The menu also closes on Escape, like the basket's drawer.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  /** The journal's menu opens: the burger's and the search field fold away. */
  const foldForJournal = () => {
    setOpen(false);
    setSearchMode("closed");
  };
  /** A menu link was followed: the menu and the field fold away, the link navigates. */
  const leave = () => {
    setOpen(false);
    setSearchMode("closed");
  };
  /** The menu's address for a screen — the encyclopedia's lands on the tab last read. */
  const hrefFor = (id: MenuScreen) =>
    href(id === "encyclopedia" ? { screen: "encyclopedia" } : { screen: id });

  return (
    <header className={s.header}>
      <div className={`${s.container} ${s.headerBar}`}>
        {/* Real addresses, followed in memory; the active screen said by aria-current. */}
        <SiteLink
          className={s.brand}
          aria-current={active === "home" ? "page" : undefined}
          href={hrefFor("home")}
          onClick={leave}
        >
          <BrandMark className={s.brandMark} />
          <span className={s.brandName}>Atlas Gourmand</span>
          <span className={s.brandTag}>{t("brand.tagline")}</span>
        </SiteLink>
        {searching ? (
          <div className={s.headerSearch} role="search">
            {search({
              onDone: doneSearching,
              onClose: closeSearch,
              autoFocus: true,
            })}
          </div>
        ) : (
          <nav className={s.nav} aria-label={t("menu.label")}>
            {ITEMS.map((id) => (
              <SiteLink
                key={id}
                className={`${s.navLink}${active === id ? ` ${s.navLinkOn}` : ""}`}
                aria-current={active === id ? "page" : undefined}
                href={hrefFor(id)}
                onClick={leave}
              >
                {t(`menu.${id}`)}
              </SiteLink>
            ))}
          </nav>
        )}
        <LanguageMenu route={route} onPick={leave} />
        <button
          type="button"
          className={`${s.displayToggle}${someOn ? ` ${s.displayToggleOn}` : ""}`}
          aria-pressed={displayPressed}
          aria-label={t("display.label")}
          title={t("display.label")}
          onClick={flipDisplay}
        >
          <Icon icon={IconAccessible} size={22} />
        </button>
        {!searching && (
          <button
            id={SEARCH_TOGGLE_ID}
            ref={searchMode === "returning" ? focusOnMount : undefined}
            type="button"
            className={`${s.searchToggle}${active === "search" ? ` ${s.searchToggleOn}` : ""}`}
            aria-label={t("search.open")}
            onClick={() => {
              setOpen(false);
              setSearchMode("open");
            }}
          >
            <Icon icon={IconSearch} size={22} />
          </button>
        )}
        <BasketButton
          className={s.basket}
          count={basketCount}
          icon={<Icon icon={ShoppingBasket} size={20} />}
          aria-haspopup="dialog"
          aria-expanded={basketOpen}
          aria-controls={BASKET_DRAWER_ID}
          // One panel at a time: the list comes in, the menu folds away.
          onClick={() => {
            setOpen(false);
            onBasket();
          }}
        />
        {journal({ onOpen: foldForJournal })}
        <button
          type="button"
          className={s.burger}
          aria-expanded={open}
          aria-controls="ag-nav-drawer"
          aria-label={open ? t("menu.close") : t("menu.open")}
          onClick={() => setOpen((o) => !o)}
        >
          <Icon icon={open ? IconX : IconMenu2} size={22} />
        </button>
      </div>
      {open && (
        <div id="ag-nav-drawer" className={s.drawer}>
          <div className={`${s.container} ${s.drawerSearch}`} role="search">
            {search({ onDone: () => setOpen(false) })}
            <SiteLink
              className={`${s.drawerLink} ${s.drawerFilters}${active === "search" ? ` ${s.drawerLinkOn}` : ""}`}
              aria-current={active === "search" ? "page" : undefined}
              href={hrefFor("search")}
              onClick={leave}
            >
              <Icon icon={IconAdjustmentsHorizontal} size={20} />
              {t("menu.advancedSearch")}
            </SiteLink>
          </div>
          <nav className={s.container} aria-label={t("menu.label")}>
            {ITEMS.map((id) => (
              <SiteLink
                key={id}
                className={`${s.drawerLink}${active === id ? ` ${s.drawerLinkOn}` : ""}`}
                aria-current={active === id ? "page" : undefined}
                href={hrefFor(id)}
                onClick={leave}
              >
                {t(`menu.${id}`)}
              </SiteLink>
            ))}
          </nav>
          <div className={`${s.container} ${s.drawerDisplay}`}>
            <button
              type="button"
              className={`${s.drawerLink} ${s.drawerFilters}${someOn ? ` ${s.drawerLinkOn}` : ""}`}
              aria-pressed={displayPressed}
              onClick={flipDisplay}
            >
              <Icon icon={IconAccessible} size={20} />
              {t("display.label")}
              <span className={s.drawerState} aria-hidden="true">
                {allOn ? t("display.on") : someOn ? t("display.partly") : t("display.off")}
              </span>
            </button>
            <DrawerLanguages route={route} onPick={leave} />
          </div>
        </div>
      )}
    </header>
  );
}

/**
 * The language switcher, from 1024: the code of the language being read, in small capitals, before
 * the accessible display's switch. It folds out a little card with each language written in itself,
 * the one being read ticked; each is a link to the same page in that language. Escape or a press
 * outside folds it, Escape putting the focus back on its button.
 */
function LanguageMenu({ route, onPick }: { route: Route; onPick: () => void }) {
  const { t } = useTranslation();
  const lang = useLang();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const onPress = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPress);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPress);
    };
  }, [open]);
  return (
    <div ref={wrap} className={s.langWrap}>
      <button
        ref={button}
        type="button"
        className={s.langToggle}
        aria-expanded={open}
        aria-controls={menuId}
        // The name begins with what the button shows, the code (WCAG 2.5.3).
        aria-label={t("language.current", {
          code: lang.toLocaleUpperCase(lang),
          name: LANGUAGE_NAMES[lang],
        })}
        title={t("language.label")}
        onClick={() => setOpen((o) => !o)}
      >
        {lang.toLocaleUpperCase(lang)}
        <span className={s.langChevron} aria-hidden="true">
          <Icon icon={IconChevronDown} size={16} />
        </span>
      </button>
      <ul id={menuId} className={s.langMenu} hidden={!open} role="list">
        {LANGS.map((l) => (
          <li key={l}>
            <LanguageLink
              lang={l}
              current={l === lang}
              route={route}
              className={s.langOption}
              onClick={() => {
                setOpen(false);
                onPick();
              }}
            >
              <span className={s.langCode} aria-hidden="true">
                {l.toLocaleUpperCase(l)}
              </span>
            </LanguageLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Below 1024, in the burger menu under « Affichage accessible »: a line that folds the languages out. */
function DrawerLanguages({ route, onPick }: { route: Route; onPick: () => void }) {
  const { t } = useTranslation();
  const lang = useLang();
  const [open, setOpen] = useState(false);
  const listId = useId();
  return (
    <>
      <button
        type="button"
        className={`${s.drawerLink} ${s.drawerFilters}`}
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
      >
        <Icon icon={IconLanguage} size={20} />
        {t("language.label")}
        <span className={s.drawerState}>
          <span lang={lang}>{LANGUAGE_NAMES[lang]}</span>
          <span className={s.langChevron} data-open={open || undefined} aria-hidden="true">
            <Icon icon={IconChevronDown} size={16} />
          </span>
        </span>
      </button>
      <ul id={listId} className={s.drawerLangs} hidden={!open} role="list">
        {LANGS.map((l) => (
          <li key={l}>
            <LanguageLink
              lang={l}
              current={l === lang}
              route={route}
              className={s.drawerLang}
              onClick={onPick}
            />
          </li>
        ))}
      </ul>
    </>
  );
}

/** A language, written in itself, linking to the same page in it — ticked when it is the one read. */
function LanguageLink({
  lang,
  current,
  route,
  className,
  onClick,
  children,
}: {
  lang: Lang;
  current: boolean;
  route: Route;
  className: string;
  onClick: () => void;
  children?: ReactNode;
}) {
  return (
    <SiteLink
      className={className}
      href={hrefOf(route, lang)}
      hrefLang={lang}
      lang={lang}
      aria-current={current ? "true" : undefined}
      onClick={onClick}
    >
      <span className={s.langTick} aria-hidden="true">
        {current && <Icon icon={IconCheck} size={16} />}
      </span>
      {LANGUAGE_NAMES[lang]}
      {children}
    </SiteLink>
  );
}

/** The footer's copyright — a sign and a year, the same in every language. */
const COPYRIGHT = "© 2026";

export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className={s.footer}>
      <div className={`${s.container} ${s.footerBar}`}>
        <span className={s.footerName}>Atlas Gourmand</span>
        <span className={s.footerLine}>{t("footer.line")}</span>
        <span className={s.footerCopy}>{COPYRIGHT}</span>
      </div>
    </footer>
  );
}
