import { useMemo, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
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
import { useContent } from "./content";
import shared from "@atlas-gourmand/site/page.module.css";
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
  const { t } = useTranslation("shopping");
  const { stores } = useContent();
  const [mode, setMode] = useState<"shop" | "arrange">("shop");
  const store = stores.find((x) => x.layout.id === storeId) ?? stores[0];
  // The visitor's arrangement, under the name the reader's language gives the store — the same
  // object from one render to the next: the route measures itself again when its layout changes.
  const kept = layouts[store.layout.id] ?? store.layout;
  const name = store.layout.name;
  const layout = useMemo(() => (kept.name === name ? kept : { ...kept, name }), [kept, name]);
  const left = items.filter((l) => !checked.includes(l.ref)).length;
  return (
    <main className={shared.container}>
      <div className={s.shopLayout}>
        <aside className={s.shopAside}>
          <header>
            <span className={s.shopKicker}>{t("head.kicker")}</span>
            <h1 className={s.shopTitle}>{t("head.title")}</h1>
          </header>
          <p className={s.shopSum}>
            <Trans
              t={t}
              i18nKey="left"
              values={{ left, total: items.length }}
              components={{ b: <b /> }}
            />
          </p>
          <fieldset className={s.storePick}>
            <legend className={shared.srOnly}>{t("store.legend")}</legend>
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
              {mode === "shop" ? t("arrange.label") : t("arrange.done")}
            </Button>
          </div>
        </aside>
        <section
          className={s.shopMain}
          aria-label={mode === "shop" ? t("route.label") : t("arrange.label")}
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
              <span className={s.shopKicker}>{t("arrange.label")}</span>
              <h2 className={s.shopArrangeTitle}>{t("arrange.title", { store: layout.name })}</h2>
              <p className={s.shopHelp}>{t("arrange.help")}</p>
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
