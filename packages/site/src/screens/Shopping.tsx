import { useMemo, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { IconCheck, IconRoute, IconShare } from "@tabler/icons-react";
import {
  AisleArranger,
  AisleRoute,
  Button,
  storeArrangement,
  type BasketEntry,
  type StoreArrangement,
  type StoreLayout,
} from "@atlas-gourmand/ui";
import { Icon } from "../icons";
import { shelfIcon } from "../signs/shelfIcons";
import {
  arrangedStore,
  dressedBasket,
  shareText,
  type ShoppingData,
} from "../slices/shoppingModel";
import { usePeekOf, type PeekWarning } from "./peeks";
import shared from "./page.module.css";
import s from "./shopping.module.css";

export {
  arrangedStore,
  dressedBasket,
  type ShoppingData,
  type ShoppingFood,
  type ShoppingStore,
} from "../slices/shoppingModel";

export interface ShoppingProps {
  /** The page's slice: the words the basket is dressed with, the stores */
  data: ShoppingData;
  /** The basket as the journal keeps it — refs, amounts, the keys of its criteria */
  basket: readonly BasketEntry[];
  /** Checked refs — the same as the drawer's */
  checked: string[];
  onChecked: (refs: string[]) => void;
  /** Each store's arrangement as the reader left it, by store id — a store never arranged is the content's */
  layouts: Readonly<Record<string, StoreArrangement>>;
  /** A store arranged: what the journal keeps of it, its codes alone */
  onLayout: (arrangement: StoreArrangement) => void;
  /** The store the list is walked through — the first one when it names none of the slice's */
  storeId: string;
  onStore: (id: string) => void;
  /** One of the reader's allergens in a foodstuff, said first on its preview */
  peekWarning?: PeekWarning;
}

/**
 * « Faire les courses »: the basket walked through the visitor's store, aisle by aisle, from
 * the door to the back. Reached from the basket's drawer only. The store is picked at the
 * top; « Ranger mes rayons » switches to arranging that store's aisles.
 */
export function Shopping({
  data,
  basket,
  checked,
  onChecked,
  layouts,
  onLayout,
  storeId,
  onStore,
  peekWarning,
}: ShoppingProps) {
  const { t } = useTranslation("shopping");
  const [mode, setMode] = useState<"shop" | "arrange">("shop");
  const store = data.stores.find((x) => x.layout.id === storeId) ?? data.stores[0]!;
  const items = useMemo(() => dressedBasket(basket, data), [basket, data]);
  const arrangement = layouts[store.layout.id];
  // The same object from one render to the next: the route measures itself again when its layout changes.
  const layout = useMemo(() => arrangedStore(store, arrangement), [store, arrangement]);
  const peek = usePeekOf(data.peeks, data.lang, peekWarning);
  const left = items.filter((l) => !checked.includes(l.ref)).length;
  const arrange = (l: StoreLayout) => onLayout(storeArrangement(l));
  // « Partager la liste »: what is left, through the system's share sheet, or copied.
  const [shareSaid, setShared] = useState<string>();
  const share = async () => {
    const title = t("share.title", { store: layout.name });
    const text = shareText(items, layout, checked, data.locale, title);
    setShared(undefined);
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text });
        return;
      } catch (e) {
        // The reader closed the sheet: nothing to say.
        if (e instanceof DOMException && e.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setShared(t("share.copied"));
    } catch {
      setShared(t("share.failed"));
    }
  };
  return (
    <main id="contenu" className={shared.container}>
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
            {data.stores.map(({ layout: l }) => (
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
          <div className={s.shopTools}>
            <Button
              variant="secondary"
              icon={<Icon icon={mode === "shop" ? IconRoute : IconCheck} size={18} />}
              aria-pressed={mode === "arrange"}
              onClick={() => setMode((m) => (m === "shop" ? "arrange" : "shop"))}
            >
              {mode === "shop" ? t("arrange.label") : t("arrange.done")}
            </Button>
            <Button
              variant="secondary"
              icon={<Icon icon={IconShare} size={18} />}
              disabled={left === 0}
              onClick={share}
            >
              {t("share.label")}
            </Button>
          </div>
          <p className={s.shareStatus} role="status">
            {shareSaid}
          </p>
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
                onLayoutChange={arrange}
                icon={shelfIcon}
                onReset={() => arrange(store.layout)}
              />
            </>
          )}
        </section>
      </div>
    </main>
  );
}
