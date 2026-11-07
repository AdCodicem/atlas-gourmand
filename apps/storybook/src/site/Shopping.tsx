import { useState } from "react";
import { IconCheck, IconRoute } from "@tabler/icons-react";
import {
  AisleArranger,
  AisleRoute,
  Button,
  type BasketLine,
  type PeekSheet,
  type StoreLayout,
} from "@atlas-gourmand/ui";
import { Icon, shelfIcon } from "../icons";
import { stores } from "./data";
import s from "./site.module.css";

/**
 * « Faire les courses »: the basket walked through the visitor's store, aisle by aisle, from
 * the door to the back. Reached from the basket's drawer only. The store is picked at the
 * top; « Ranger mes rayons » switches to arranging that store's aisles.
 */
export function Shopping({
  items,
  checked,
  onChecked,
  layouts,
  onLayout,
  storeId,
  onStore,
  peek,
}: {
  items: BasketLine[];
  /** Checked refs — the same as the drawer's */
  checked: string[];
  onChecked: (refs: string[]) => void;
  /** Every store's layout, as the visitor left it, by store id */
  layouts: Record<string, StoreLayout>;
  onLayout: (layout: StoreLayout) => void;
  storeId: string;
  onStore: (id: string) => void;
  peek?: (ref: string) => PeekSheet | undefined;
}) {
  const [mode, setMode] = useState<"shop" | "arrange">("shop");
  const store = stores.find((x) => x.layout.id === storeId) ?? stores[0];
  const layout = layouts[store.layout.id] ?? store.layout;
  const left = items.filter((l) => !checked.includes(l.ref)).length;
  return (
    <main className={s.container}>
      <div className={s.shopLayout}>
        <aside className={s.shopAside}>
          <header>
            <span className={s.shopKicker}>Liste de courses</span>
            <h1 className={s.shopTitle}>Faire les courses</h1>
          </header>
          <p className={s.shopSum}>
            <b>{left}</b> à prendre sur {items.length}
          </p>
          <fieldset className={s.storePick}>
            <legend className={s.srOnly}>Ton magasin</legend>
            {stores.map(({ layout: l }) => (
              <label key={l.id} className={s.storeChip}>
                <input
                  type="radio"
                  name="store"
                  checked={l.id === store.layout.id}
                  onChange={() => onStore(l.id)}
                />
                <span>{l.name}</span>
              </label>
            ))}
          </fieldset>
          <p className={s.storeNote}>{store.note}</p>
          <div>
            <Button
              variant="secondary"
              icon={<Icon icon={mode === "shop" ? IconRoute : IconCheck} size={18} />}
              aria-pressed={mode === "arrange"}
              onClick={() => setMode((m) => (m === "shop" ? "arrange" : "shop"))}
            >
              {mode === "shop" ? "Ranger mes rayons" : "Terminé"}
            </Button>
          </div>
        </aside>
        <section
          className={s.shopMain}
          aria-label={mode === "shop" ? "Ta liste, rayon par rayon" : "Ranger mes rayons"}
        >
          {mode === "shop" ? (
            <AisleRoute
              items={items}
              layout={layout}
              checked={checked}
              onChange={onChecked}
              icon={shelfIcon}
              peek={peek}
            />
          ) : (
            <>
              <span className={s.shopKicker}>Ranger mes rayons</span>
              <h2 className={s.shopArrangeTitle}>{layout.name}, de l'entrée au fond</h2>
              <p className={s.shopHelp}>
                Glisse un rayon par sa poignée, ou monte-le et descends-le avec les flèches. L'œil
                le retire de ce magasin. Ouvre un rayon pour ranger ses articles dans l'ordre des
                étagères, ou pour en glisser un dans un autre rayon.
              </p>
              <AisleArranger
                items={items}
                layout={layout}
                onLayoutChange={onLayout}
                icon={shelfIcon}
                onReset={() => onLayout(store.layout)}
              />
            </>
          )}
        </section>
      </div>
    </main>
  );
}
