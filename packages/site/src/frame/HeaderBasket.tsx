import { useMemo } from "react";
import { ShoppingBasket } from "lucide-react";
import { BasketButton, BasketDrawer, Button, type BasketEntry } from "@atlas-gourmand/ui";
import { Icon } from "../icons";
import { useSiteTranslation } from "../i18n";
import { usePeekOf, type PeekWarning } from "../screens/peeks";
import { dressedBasket, type ShoppingData } from "../slices/shoppingModel";
import { useHrefOf } from "./Header";
import s from "./frame.module.css";

/** The id of the basket's drawer, which the basket button controls. */
const DRAWER_ID = "ag-basket-drawer";

export interface HeaderBasketProps {
  /** The basket as the journal keeps it — the button counts its lines */
  basket: readonly BasketEntry[];
  /** The basket's checked lines, shared with the shopping page */
  checked: string[];
  onChecked: (refs: string[]) => void;
  onRemove: (ref: string) => void;
  onClear: () => void;
  /** Whether the drawer is open — the frame puts it away on a change of page */
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /**
   * The words the list is dressed with — the shopping page's slice; absent while they come, the
   * drawer says the list is on its way (`failed`: it couldn't come, `onRetry` asks again)
   */
  data?: ShoppingData;
  failed?: boolean;
  onRetry?: () => void;
  /** Called as the drawer opens — the header folds whatever else it has open */
  onOpen?: () => void;
  /** One of the reader's allergens in a foodstuff, said first on its preview */
  peekWarning?: PeekWarning;
}

/**
 * The header's basket: `BasketButton` beside the journal's icon at every width, its dot counting
 * the basket's lines, and `BasketDrawer` over the page — the whole list, « Faire les courses »
 * leading to the shopping page. The list is dressed from the shopping page's slice, which the app
 * reads when the drawer first opens.
 */
export function HeaderBasket({
  basket,
  checked,
  onChecked,
  onRemove,
  onClear,
  open,
  onOpenChange,
  data,
  failed,
  onRetry,
  onOpen,
  peekWarning,
}: HeaderBasketProps) {
  const { t, lang } = useSiteTranslation();
  const hrefOf = useHrefOf();
  const items = useMemo(() => (data ? dressedBasket(basket, data) : []), [basket, data]);
  const peek = usePeekOf(data?.peeks ?? {}, lang, peekWarning);
  const status = data ? undefined : (
    <div className={s.basketStatus} role="status">
      {failed ? (
        <>
          <p>{t("basket.failed")}</p>
          {onRetry && (
            <Button variant="secondary" onClick={onRetry}>
              {t("basket.retry")}
            </Button>
          )}
        </>
      ) : (
        <p>{t("basket.opening")}</p>
      )}
    </div>
  );
  return (
    <>
      <BasketButton
        count={basket.length}
        icon={<Icon icon={ShoppingBasket} size={20} />}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={DRAWER_ID}
        onClick={() => {
          if (!open) onOpen?.();
          onOpenChange(!open);
        }}
      />
      <BasketDrawer
        id={DRAWER_ID}
        open={open}
        onClose={() => onOpenChange(false)}
        shopHref={hrefOf({ screen: "shopping" }, lang)}
        onShop={() => onOpenChange(false)}
        status={status}
        items={items}
        checked={checked}
        onChange={onChecked}
        onRemove={onRemove}
        onClear={onClear}
        peek={peek}
      />
    </>
  );
}
