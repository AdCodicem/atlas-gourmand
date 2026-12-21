import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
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
import {
  BrandMark,
  DEFAULT_DISPLAY,
  isFullyAccessible,
  Link,
  type DisplayPrefs,
} from "@atlas-gourmand/ui";
import { LANGUAGE_NAMES, useSiteTranslation } from "../i18n";
import { Icon } from "../icons";
import {
  hrefOf,
  LANGS,
  NO_SLUGS,
  type EncyclopediaTab,
  type Lang,
  type Route,
  type ScreenId,
  type SlugTable,
} from "../paths";
import s from "./frame.module.css";

/** A screen the menu leads to — a recipe, the cooking mode and a label are reached from their pages. */
type MenuScreen = Exclude<ScreenId, "recipe" | "cook" | "label" | "place">;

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

/** How the header asks for its search field: where it goes, and what to do once it has served. */
export interface HeaderSearchSlot {
  /** The field has served — a pick, Enter: put it away */
  onDone: () => void;
  /** Folds the field back into the magnifier (wide screens only) */
  onClose?: () => void;
  autoFocus?: boolean;
}

/** What a tool beside the menu is told: it opened, the menu and the search field fold away. */
export interface HeaderToolSlot {
  onOpen: () => void;
}

const SlugsContext = createContext<SlugTable>(NO_SLUGS);

/**
 * Hands the content's slugs to the frame: the language switcher links to the same page in the
 * other language, and a recipe's or a sheet's address is written with its slug. Without it, the
 * frame's own pages only — none of them has a slug.
 */
export function SlugsProvider({ slugs, children }: { slugs: SlugTable; children?: ReactNode }) {
  return <SlugsContext.Provider value={slugs}>{children}</SlugsContext.Provider>;
}

/** A page's address in a language, with the slugs the app handed down. */
export function useHrefOf(): (route: Route, lang: Lang) => string {
  const slugs = useContext(SlugsContext);
  return (route, lang) => hrefOf(route, lang, slugs);
}

export interface HeaderProps {
  /** The menu entry that stands for the page shown, if any */
  active?: ScreenId;
  /** The page shown — the language switcher leads to the same page in the other language */
  route: Route;
  /**
   * The page's query, which the language switcher keeps (`?with=egg`: the same search in the other
   * language) — none when absent
   */
  query?: string;
  /** The accessible display's four settings — the switch turns them all on, or all off */
  display: DisplayPrefs;
  onDisplay: (prefs: DisplayPrefs) => void;
  /**
   * The search field, laid over the links from the magnifier, and at the head of the burger menu
   * with a « Recherche avancée » line. Without it, no magnifier and no search in the menu.
   */
  search?: (slot: HeaderSearchSlot) => ReactNode;
  /** The basket, after the magnifier. `onOpen`: its drawer opens, the burger's menu folds away. */
  basket?: (slot: HeaderToolSlot) => ReactNode;
  /**
   * The tab the menu's encyclopedia entry leads to — the ingredients' when absent: the
   * encyclopedia itself is no page. The mockup passes the tab last read.
   */
  encyclopediaTab?: EncyclopediaTab;
  /**
   * The journal's icon and its menu, beside the basket — at every width, never in the burger.
   * `onOpen`: its menu opens, the burger's and the search field fold away.
   */
  journal?: (slot: HeaderToolSlot) => ReactNode;
}

/**
 * The header every page shares: the brand, the menu (links from 1024, a burger below), the
 * language switcher, the accessible display's switch — and, where the app has them, the search,
 * the basket and the journal, which it hands in as slots. Its links are drawn by the app's router
 * link (`LinkProvider`), never a router's own.
 */
export function Header({
  active,
  route,
  query,
  display,
  onDisplay,
  search,
  basket,
  journal,
  encyclopediaTab = "ingredients",
}: HeaderProps) {
  const { t, lang } = useSiteTranslation();
  const hrefIn = useHrefOf();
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
  const searching = search !== undefined && searchMode === "open";
  // Back where the reader was, once the field has gone: the magnifier focuses itself in the
  // commit that mounts it, never from a timer — a deferred frame (throttled in a background tab)
  // could land after a navigation and steal the new heading's focus. Stable, so it runs once.
  const focusOnMount = useCallback((el: HTMLButtonElement | null) => el?.focus(), []);
  const closeSearch = () => setSearchMode("returning");
  /** The field has served (a pick, Enter): it folds away, the focus goes with the navigation. */
  const doneSearching = () => setSearchMode("closed");

  const header = useRef<HTMLElement>(null);
  const drawer = useRef<HTMLDivElement>(null);
  const burger = useRef<HTMLButtonElement>(null);
  // The menu also closes on Escape, like the basket's drawer — the focus it held going back to the
  // burger rather than to the page's top —, and on a press outside the header.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (drawer.current?.contains(document.activeElement)) burger.current?.focus();
      setOpen(false);
    };
    const onPress = (e: PointerEvent) => {
      if (!header.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPress);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPress);
    };
  }, [open]);

  /** A tool beside the menu opened: the burger's menu and the search field fold away. */
  const foldForTool = () => {
    setOpen(false);
    setSearchMode("closed");
  };
  /** A menu link was followed: the menu and the field fold away, the link navigates. */
  const leave = foldForTool;
  /** The menu's address for a screen — the encyclopedia's, one of its tabs. */
  const hrefFor = (id: MenuScreen) =>
    hrefIn(
      id === "encyclopedia"
        ? { screen: "encyclopedia", view: { tab: encyclopediaTab } }
        : { screen: id },
      lang,
    );

  return (
    <header ref={header} className={s.header}>
      <div className={`${s.container} ${s.headerBar}`}>
        {/* Real addresses; the active screen said by aria-current. */}
        <Brand current={active === "home"} onClick={leave} />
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
              <Link
                key={id}
                className={`${s.navLink}${active === id ? ` ${s.navLinkOn}` : ""}`}
                aria-current={active === id ? "page" : undefined}
                href={hrefFor(id)}
                onClick={leave}
              >
                {t(`menu.${id}`)}
              </Link>
            ))}
          </nav>
        )}
        <LanguageMenu route={route} query={query} onPick={leave} />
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
        {search && !searching && (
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
        {/* One panel at a time: the list or the journal's menu comes in, the burger's folds away. */}
        {basket?.({ onOpen: () => setOpen(false) })}
        {journal?.({ onOpen: foldForTool })}
        <button
          ref={burger}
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
        <div ref={drawer} id="ag-nav-drawer" className={s.drawer}>
          {search && (
            <div className={`${s.container} ${s.drawerSearch}`} role="search">
              {search({ onDone: () => setOpen(false) })}
              <Link
                className={`${s.drawerLink} ${s.drawerFilters}${active === "search" ? ` ${s.drawerLinkOn}` : ""}`}
                aria-current={active === "search" ? "page" : undefined}
                href={hrefFor("search")}
                onClick={leave}
              >
                <Icon icon={IconAdjustmentsHorizontal} size={20} />
                {t("menu.advancedSearch")}
              </Link>
            </div>
          )}
          <nav className={s.container} aria-label={t("menu.label")}>
            {ITEMS.map((id) => (
              <Link
                key={id}
                className={`${s.drawerLink}${active === id ? ` ${s.drawerLinkOn}` : ""}`}
                aria-current={active === id ? "page" : undefined}
                href={hrefFor(id)}
                onClick={leave}
              >
                {t(`menu.${id}`)}
              </Link>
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
            <DrawerLanguages route={route} query={query} onPick={leave} />
          </div>
        </div>
      )}
    </header>
  );
}

/**
 * The header of a page that runs no script (the page a host answers an unknown address with): the
 * brand alone, linking to the home page — no menu, no switch, nothing that needs a script to open.
 */
export function BareHeader() {
  return (
    <header className={s.header}>
      <div className={`${s.container} ${s.headerBar}`}>
        <Brand current={false} />
      </div>
    </header>
  );
}

/** The journal's mark, its name and its line, linking to the home page in the language read. */
function Brand({ current, onClick }: { current: boolean; onClick?: () => void }) {
  const { t, lang } = useSiteTranslation();
  const hrefIn = useHrefOf();
  return (
    <Link
      className={s.brand}
      aria-current={current ? "page" : undefined}
      href={hrefIn({ screen: "home" }, lang)}
      onClick={onClick}
    >
      <BrandMark className={s.brandMark} />
      <span className={s.brandName}>Atlas Gourmand</span>
      <span className={s.brandTag}>{t("brand.tagline")}</span>
    </Link>
  );
}

/**
 * The language switcher, from 1024: the code of the language being read, in small capitals, before
 * the accessible display's switch. It folds out a little card with each language written in itself,
 * the one being read ticked; each is a link to the same page in that language. Escape or a press
 * outside folds it, Escape putting the focus back on its button.
 */
function LanguageMenu({
  route,
  query,
  onPick,
}: {
  route: Route;
  query?: string;
  onPick: () => void;
}) {
  const { t, lang } = useSiteTranslation();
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
              query={query}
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
function DrawerLanguages({
  route,
  query,
  onPick,
}: {
  route: Route;
  query?: string;
  onPick: () => void;
}) {
  const { t, lang } = useSiteTranslation();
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
              query={query}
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
  query = "",
  className,
  onClick,
  children,
}: {
  lang: Lang;
  current: boolean;
  route: Route;
  query?: string;
  className: string;
  onClick: () => void;
  children?: ReactNode;
}) {
  const hrefIn = useHrefOf();
  return (
    <Link
      className={className}
      href={hrefIn(route, lang) + query}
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
    </Link>
  );
}
