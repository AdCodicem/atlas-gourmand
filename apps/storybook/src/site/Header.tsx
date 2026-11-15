import { useCallback, useEffect, useState, type ReactNode } from "react";
import {
  IconAccessible,
  IconAdjustmentsHorizontal,
  IconMenu2,
  IconSearch,
  IconX,
} from "@tabler/icons-react";
import { ShoppingBasket } from "lucide-react";
import {
  BasketButton,
  DEFAULT_DISPLAY,
  isFullyAccessible,
  type DisplayPrefs,
} from "@atlas-gourmand/ui";
import { Icon } from "../icons";
import { hrefOf, SiteLink } from "./routes";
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
  | "shopping";

/** A screen the menu leads to — a recipe and the cooking mode are reached from their pages. */
type MenuScreen = Exclude<ScreenId, "recipe" | "cook">;

const ITEMS: Array<[MenuScreen, string]> = [
  ["home", "Accueil"],
  ["map", "Carte"],
  ["explore", "Explorer"],
  ["encyclopedia", "L'encyclopédie"],
  // no « Recherche »: the magnifier is the way in, its field ending on « Recherche avancée »
  ["convert", "Conversions"],
  ["profile", "Ton carnet"],
];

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
  basketCount,
  basketOpen,
  onBasket,
  search,
  display,
  onDisplay,
}: {
  active: ScreenId;
  /** Lines in the shopping list — the basket's dot */
  basketCount: number;
  basketOpen: boolean;
  /** The basket was pressed: the list's drawer opens over whatever page is shown */
  onBasket: () => void;
  /** The search field, laid over the links from the magnifier, and at the head of the burger menu */
  search: (slot: HeaderSearchSlot) => ReactNode;
  /** The accessible display's four settings — the switch turns them all on, or all off */
  display: DisplayPrefs;
  onDisplay: (prefs: DisplayPrefs) => void;
}) {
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

  // The menu also closes on Escape, like the basket's drawer.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  /** A menu link was followed: the menu and the field fold away, the link navigates. */
  const leave = () => {
    setOpen(false);
    setSearchMode("closed");
  };
  /** The menu's address for a screen — the encyclopedia's lands on the tab last read. */
  const hrefFor = (id: MenuScreen) =>
    hrefOf(id === "encyclopedia" ? { screen: "encyclopedia" } : { screen: id });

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
          <span className={s.brandName}>Atlas Gourmand</span>
          <span className={s.brandTag}>carnet de recettes du monde</span>
        </SiteLink>
        {searching ? (
          <div className={s.headerSearch} role="search">
            {search({
              onDone: () => setSearchMode("closed"),
              onClose: closeSearch,
              autoFocus: true,
            })}
          </div>
        ) : (
          <nav className={s.nav} aria-label="Menu principal">
            {ITEMS.map(([id, label]) => (
              <SiteLink
                key={id}
                className={`${s.navLink}${active === id ? ` ${s.navLinkOn}` : ""}`}
                aria-current={active === id ? "page" : undefined}
                href={hrefFor(id)}
                onClick={leave}
              >
                {label}
              </SiteLink>
            ))}
          </nav>
        )}
        <button
          type="button"
          className={`${s.displayToggle}${someOn ? ` ${s.displayToggleOn}` : ""}`}
          aria-pressed={displayPressed}
          aria-label="Affichage accessible"
          title="Affichage accessible"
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
            aria-label="Rechercher"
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
        <button
          type="button"
          className={s.burger}
          aria-expanded={open}
          aria-controls="ag-nav-drawer"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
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
              Recherche avancée
            </SiteLink>
          </div>
          <nav className={s.container} aria-label="Menu principal">
            {ITEMS.map(([id, label]) => (
              <SiteLink
                key={id}
                className={`${s.drawerLink}${active === id ? ` ${s.drawerLinkOn}` : ""}`}
                aria-current={active === id ? "page" : undefined}
                href={hrefFor(id)}
                onClick={leave}
              >
                {label}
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
              Affichage accessible
              <span className={s.drawerState} aria-hidden="true">
                {allOn ? "activé" : someOn ? "en partie" : "désactivé"}
              </span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className={s.footer}>
      <div className={`${s.container} ${s.footerBar}`}>
        <span className={s.footerName}>Atlas Gourmand</span>
        <span className={s.footerLine}>Chaque recette est un visa pour ailleurs.</span>
        <span className={s.footerCopy}>© 2026</span>
      </div>
    </footer>
  );
}
