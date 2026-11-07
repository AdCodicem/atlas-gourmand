import { useEffect, useState, type ReactNode } from "react";
import { IconAdjustmentsHorizontal, IconMenu2, IconSearch, IconX } from "@tabler/icons-react";
import { ShoppingBasket } from "lucide-react";
import { BasketButton } from "@atlas-gourmand/ui";
import { Icon } from "../icons";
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

const ITEMS: Array<[ScreenId, string]> = [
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
  onNav,
  basketCount,
  basketOpen,
  onBasket,
  search,
}: {
  active: ScreenId;
  onNav: (s: ScreenId) => void;
  /** Lines in the shopping list — the basket's dot */
  basketCount: number;
  basketOpen: boolean;
  /** The basket was pressed: the list's drawer opens over whatever page is shown */
  onBasket: () => void;
  /** The search field, laid over the links from the magnifier, and at the head of the burger menu */
  search: (slot: HeaderSearchSlot) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  // Wide screens: the magnifier unfolds the field over the links, the header keeps its width.
  const [searching, setSearching] = useState(false);
  const closeSearch = () => {
    setSearching(false);
    // back where the reader was, once the field has gone and the magnifier is back
    requestAnimationFrame(() => document.getElementById(SEARCH_TOGGLE_ID)?.focus());
  };

  // The menu also closes on Escape, like the basket's drawer.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (id: ScreenId) => {
    setOpen(false);
    setSearching(false);
    onNav(id);
  };

  return (
    <header className={s.header}>
      <div className={`${s.container} ${s.headerBar}`}>
        <a
          href="#"
          className={s.brand}
          onClick={(e) => {
            e.preventDefault();
            go("home");
          }}
        >
          <span className={s.brandName}>Atlas Gourmand</span>
          <span className={s.brandTag}>carnet de recettes du monde</span>
        </a>
        {searching ? (
          <div className={s.headerSearch} role="search">
            {search({ onDone: () => setSearching(false), onClose: closeSearch, autoFocus: true })}
          </div>
        ) : (
          <nav className={s.nav}>
            {ITEMS.map(([id, label]) => (
              <a
                key={id}
                href="#"
                className={`${s.navLink}${active === id ? ` ${s.navLinkOn}` : ""}`}
                onClick={(e) => {
                  e.preventDefault();
                  go(id);
                }}
              >
                {label}
              </a>
            ))}
          </nav>
        )}
        {!searching && (
          <button
            id={SEARCH_TOGGLE_ID}
            type="button"
            className={`${s.searchToggle}${active === "search" ? ` ${s.searchToggleOn}` : ""}`}
            aria-label="Rechercher"
            onClick={() => {
              setOpen(false);
              setSearching(true);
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
            <a
              href="#"
              className={`${s.drawerLink} ${s.drawerFilters}${active === "search" ? ` ${s.drawerLinkOn}` : ""}`}
              onClick={(e) => {
                e.preventDefault();
                go("search");
              }}
            >
              <Icon icon={IconAdjustmentsHorizontal} size={20} />
              Recherche avancée
            </a>
          </div>
          <nav className={s.container}>
            {ITEMS.map(([id, label]) => (
              <a
                key={id}
                href="#"
                className={`${s.drawerLink}${active === id ? ` ${s.drawerLinkOn}` : ""}`}
                onClick={(e) => {
                  e.preventDefault();
                  go(id);
                }}
              >
                {label}
              </a>
            ))}
          </nav>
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
