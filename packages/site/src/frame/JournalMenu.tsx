import { useEffect, useId, useRef, useState } from "react";
import {
  IconAdjustmentsHorizontal,
  IconId,
  IconLogin2,
  IconLogout,
  IconNotebook,
  IconUserCircle,
} from "@tabler/icons-react";
import { Link } from "@atlas-gourmand/ui";
import { Icon } from "../icons";
import { useSiteTranslation } from "../i18n";
import type { Account } from "../account";
import { useHrefOf } from "./Header";
import shared from "../screens/page.module.css";
import s from "./frame.module.css";

export interface JournalMenuProps {
  /** The account signed in — none: the journal lives on the device */
  account?: Pick<Account, "name" | "email" | "photo">;
  /** Labels earned and not seen yet */
  unseen: number;
  /** One of the journal's pages is shown */
  current: boolean;
  /** Offers to sign in and to create a journal — not where there is no account to open (no API) */
  signIn?: boolean;
  /** Called as the menu opens — the header folds whatever else it has open */
  onOpen: () => void;
  onSignOut?: () => void;
}

/**
 * The journal's icon, beside the basket at every width — Tabler's `user-circle` without an account;
 * signed in, a round with the passport photo, or the initial in passport blue. A vermilion dot, no
 * number, for a label not seen yet; the name says it in words. It folds out the journal's menu: a
 * card under the icon from 1024, a sheet of paper from the bottom below. « Se connecter » is
 * secondary — the page keeps its one vermilion button. A disclosure, not an ARIA menu.
 */
export function JournalMenu({
  account,
  unseen,
  current,
  signIn = true,
  onOpen,
  onSignOut,
}: JournalMenuProps) {
  const { t, lang } = useSiteTranslation();
  const hrefIn = useHrefOf();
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
  const name = account?.name;
  const label = name
    ? unseen
      ? t("journalMenu.buttonNamedNew", { name, count: unseen })
      : t("journalMenu.buttonNamed", { name })
    : unseen
      ? t("journalMenu.buttonNew", { count: unseen })
      : t("journalMenu.button");
  const close = () => setOpen(false);
  const avatar = (large?: boolean) =>
    account?.photo ? (
      <img className={`${s.avatar}${large ? ` ${s.avatarLg}` : ""}`} src={account.photo} alt="" />
    ) : (
      <span className={`${s.avatar}${large ? ` ${s.avatarLg}` : ""}`} aria-hidden="true">
        {account?.name.charAt(0).toLocaleUpperCase(lang)}
      </span>
    );
  return (
    <div ref={wrap} className={s.journalMenuWrap}>
      <button
        ref={button}
        type="button"
        className={`${s.journalButton}${current || open ? ` ${s.journalButtonOn}` : ""}`}
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={label}
        title={t("journalMenu.button")}
        onClick={() => {
          if (!open) onOpen();
          setOpen((o) => !o);
        }}
      >
        {account ? avatar() : <Icon icon={IconUserCircle} size={24} />}
        {unseen > 0 && <span className={s.journalDot} aria-hidden="true" />}
      </button>
      <div id={menuId} className={s.journalMenu} hidden={!open}>
        {account && (
          <div className={s.journalMenuHead}>
            {avatar(true)}
            <div>
              <div className={s.journalMenuName} translate="no">
                {account.name}
              </div>
              <div className={s.journalMenuMail} translate="no">
                {account.email}
              </div>
            </div>
          </div>
        )}
        <ul className={s.journalMenuList} role="list">
          <li>
            <Link
              className={s.journalMenuItem}
              href={hrefIn({ screen: "profile" }, lang)}
              onClick={close}
            >
              <Icon icon={IconNotebook} size={20} />
              {t("journalMenu.journal")}
              {unseen > 0 && (
                <span className={s.journalMenuCount} data-a11y-counter="">
                  {t("journalMenu.new", { count: unseen })}
                </span>
              )}
            </Link>
          </li>
          <li>
            <Link
              className={s.journalMenuItem}
              href={hrefIn({ screen: "preferences" }, lang)}
              onClick={close}
            >
              <Icon icon={IconAdjustmentsHorizontal} size={20} />
              {t("journalMenu.prefs")}
            </Link>
          </li>
          {account && (
            <li>
              <Link
                className={s.journalMenuItem}
                href={hrefIn({ screen: "account" }, lang)}
                onClick={close}
              >
                <Icon icon={IconId} size={20} />
                {t("journalMenu.account")}
              </Link>
            </li>
          )}
        </ul>
        {(account ? !!onSignOut : signIn) && <div className={s.journalMenuSep} />}
        {account
          ? onSignOut && (
              <button
                type="button"
                className={s.journalMenuItem}
                onClick={() => {
                  close();
                  onSignOut();
                }}
              >
                <Icon icon={IconLogout} size={20} />
                {t("journalMenu.signOut")}
              </button>
            )
          : signIn && (
              <div className={s.journalMenuPitch}>
                <p>{t("journalMenu.pitch")}</p>
                <Link
                  className={shared.linkButton}
                  href={hrefIn({ screen: "signin" }, lang)}
                  onClick={close}
                >
                  <Icon icon={IconLogin2} size={18} />
                  {t("journalMenu.signIn")}
                </Link>
                <Link
                  className={shared.linkButtonGhost}
                  href={hrefIn({ screen: "signup" }, lang)}
                  onClick={close}
                >
                  {t("journalMenu.signUp")}
                </Link>
              </div>
            )}
      </div>
    </div>
  );
}
