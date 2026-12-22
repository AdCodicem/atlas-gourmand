import { useEffect, useRef, type KeyboardEvent, type ReactNode, type SyntheticEvent } from "react";
import { useUiTranslation } from "../../i18n/i18n";
import { Link } from "../core/link";
import { ShoppingList, type ShoppingListProps } from "./ShoppingList";
import styles from "./BasketDrawer.module.css";

/**
 * The shopping list, within reach of any page: a strip of paper that comes in from the
 * right when the header's `BasketButton` is pressed.
 *
 * It holds the whole `ShoppingList` — checking off, removing, clearing, the quick look at
 * the sheets — and takes all its props. Pass `checked` with `onChange`: the drawer only
 * renders the list while it is open, so a list left to keep its own checks would forget
 * them on closing.
 *
 * A modal dialog: focus stays inside while it is open and goes back to the basket button when it
 * closes; Escape, the cross or a press anywhere outside close it. The page behind keeps
 * its look — no scrim, paper is opaque — and stops scrolling.
 *
 * The drawer stays a flat list. With `onShop`, a link under its title opens the shopping page,
 * where the same basket is sorted by the aisles of the visitor's store (`AisleRoute`).
 */
export interface BasketDrawerProps extends Omit<ShoppingListProps, "style"> {
  open: boolean;
  /** Escape, the cross, a press outside — the parent sets `open` back to `false` */
  onClose: () => void;
  /** The dialog's id, for the basket button's `aria-controls` */
  id?: string;
  /** The cross's accessible name, default « Fermer la liste » (the catalog's `basketDrawer.close`) */
  closeLabel?: string;
  /**
   * Puts « Faire les courses » under the title: the parent puts the drawer away and opens the
   * page that walks the list through a store, aisle by aisle.
   */
  onShop?: () => void;
  /**
   * The shopping page's address: « Faire les courses » is then a link to it — what a page should
   * be reached by —, `onShop` still called first, to put the drawer away.
   */
  shopHref?: string;
  /**
   * Drawn in place of the list while the app can't show it yet — its words still on their way
   * (« Ta liste arrive… »), or a read that failed and its retry.
   */
  status?: ReactNode;
}

export function BasketDrawer({
  open,
  onClose,
  id,
  closeLabel,
  onShop,
  shopHref,
  status,
  title: titleProp,
  ...list
}: BasketDrawerProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const { t } = useUiTranslation();
  const title = titleProp ?? t("shoppingList.title");

  // A dialog element opens and closes through its own methods. Where it has none (an
  // older browser, a test DOM), the attribute does — without the top layer and the trap.
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
    } else if (!open && dialog.open) {
      if (typeof dialog.close === "function") dialog.close();
      else dialog.removeAttribute("open");
    }
  }, [open]);

  // A modal dialog doesn't hold the page still: under it the wheel would scroll the page
  // and put back any card a line has out.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = before;
    };
  }, [open]);

  // Escape first puts back a card a line has out; only the next one closes the drawer.
  // `Peek` puts its card away on the key itself, before the dialog hears of it: whether
  // one was out is noted on the way down, ahead of it.
  const cardWasOut = useRef(false);
  const onKeyDownCapture = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key === "Escape") cardWasOut.current = cardOut(ref.current);
  };
  const onCancel = (e: SyntheticEvent<HTMLDialogElement>) => {
    e.preventDefault();
    const held = cardWasOut.current || cardOut(ref.current);
    cardWasOut.current = false;
    if (!held) onClose();
  };

  // « Faire les courses »: a link to the page when the app gives its address, a button otherwise.
  const shopContent = (
    <>
      <span className={styles.shopText}>
        <span className={styles.shopTitle}>{t("basketDrawer.shop")}</span>
        <span className={styles.shopHint}>{t("basketDrawer.shopHint")}</span>
      </span>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 12l14 0" />
        <path d="M13 18l6 -6" />
        <path d="M13 6l6 6" />
      </svg>
    </>
  );
  const shop = shopHref ? (
    <Link href={shopHref} className={styles.shop} onClick={onShop}>
      {shopContent}
    </Link>
  ) : onShop ? (
    <button type="button" className={styles.shop} onClick={onShop}>
      {shopContent}
    </button>
  ) : null;

  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- a press on the dialog's backdrop closes it; Escape and the cross do so by keyboard
    <dialog
      ref={ref}
      id={id}
      className={styles.drawer}
      aria-label={title}
      onKeyDownCapture={onKeyDownCapture}
      onCancel={onCancel}
      // A browser may still close it on its own (a second Escape it won't let be held
      // back): the parent has to hear of it.
      onClose={() => {
        if (open) onClose();
      }}
      // The panel fills the dialog: a press that lands on the dialog itself landed on
      // its backdrop, outside the paper.
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={styles.panel}>
        <div className={styles.bar}>
          <button
            type="button"
            className={styles.close}
            aria-label={closeLabel ?? t("basketDrawer.close")}
            onClick={onClose}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M18 6l-12 12" />
              <path d="M6 6l12 12" />
            </svg>
          </button>
        </div>
        {open && shop}
        {open && (status ?? <ShoppingList {...list} title={title} />)}
      </div>
    </dialog>
  );
}

function cardOut(dialog: HTMLDialogElement | null) {
  if (!dialog || typeof HTMLElement.prototype.showPopover !== "function") return false;
  return !!dialog.querySelector(":popover-open");
}
