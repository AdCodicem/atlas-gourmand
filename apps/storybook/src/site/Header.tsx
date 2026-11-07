import { useEffect, useState } from "react";
import { IconMenu2, IconX } from "@tabler/icons-react";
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
  ["search", "Recherche"],
  ["convert", "Conversions"],
  ["profile", "Ton carnet"],
];

/** The id of the basket's drawer, which the basket button controls. */
export const BASKET_DRAWER_ID = "ag-basket-drawer";

export function Header({
  active,
  onNav,
  basketCount,
  basketOpen,
  onBasket,
}: {
  active: ScreenId;
  onNav: (s: ScreenId) => void;
  /** Lines in the shopping list — the basket's dot */
  basketCount: number;
  basketOpen: boolean;
  /** The basket was pressed: the list's drawer opens over whatever page is shown */
  onBasket: () => void;
}) {
  const [open, setOpen] = useState(false);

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
