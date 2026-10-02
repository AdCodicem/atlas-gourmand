import { useEffect, useState } from "react";
import { Menu, ShoppingCart, X } from "lucide-react";
import { Icon } from "../icons";
import s from "./site.module.css";

export type ScreenId =
  "home" | "recipe" | "map" | "explore" | "cellar" | "search" | "convert" | "profile";

const ITEMS: Array<[ScreenId, string]> = [
  ["home", "Accueil"],
  ["map", "Carte"],
  ["explore", "Explorer"],
  ["cellar", "Le cellier"],
  ["search", "Recherche"],
  ["convert", "Conversions"],
  ["profile", "Ton carnet"],
];

export function Header({ active, onNav }: { active: ScreenId; onNav: (s: ScreenId) => void }) {
  const [open, setOpen] = useState(false);

  // The drawer also closes on Escape: it is the site's only modal panel.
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
        <span className={s.cart}>
          <Icon icon={ShoppingCart} size={20} />
        </span>
        <button
          type="button"
          className={s.burger}
          aria-expanded={open}
          aria-controls="ag-nav-drawer"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          onClick={() => setOpen((o) => !o)}
        >
          <Icon icon={open ? X : Menu} size={22} />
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
