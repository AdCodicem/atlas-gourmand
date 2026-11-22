import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  IconAdjustmentsHorizontal,
  IconId,
  IconLogin2,
  IconLogout,
  IconNotebook,
  IconUserCircle,
} from "@tabler/icons-react";
import { Icon } from "../icons";
import type { Account } from "./auth";
import { SiteLink, useHref } from "./routes";
import s from "./site.module.css";

/**
 * The journal's icon, beside the basket at every width — Tabler's `user-circle` without an account;
 * signed in, a round with the passport photo, or the initial in passport blue. A vermilion dot, no
 * number, for a label not seen yet; the name says it in words. It folds out the journal's menu: a
 * card under the icon from 1024, a sheet of paper from the bottom below. « Se connecter » is
 * secondary — the page keeps its one vermilion button.
 */
export function JournalMenu({
  account,
  unseen,
  current,
  onOpen,
  onSignOut,
}: {
  account?: Account;
  /** Labels earned and not seen yet */
  unseen: number;
  /** One of the journal's pages is shown */
  current: boolean;
  onOpen: () => void;
  onSignOut: () => void;
}) {
  const { t } = useTranslation("account");
  const href = useHref();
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
      ? t("menu.buttonNamedNew", { name, count: unseen })
      : t("menu.buttonNamed", { name })
    : unseen
      ? t("menu.buttonNew", { count: unseen })
      : t("menu.button");
  const close = () => setOpen(false);
  return (
    <div ref={wrap} className={s.journalMenuWrap}>
      <button
        ref={button}
        type="button"
        className={`${s.journalButton}${current || open ? ` ${s.journalButtonOn}` : ""}`}
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={label}
        title={t("menu.button")}
        onClick={() => {
          if (!open) onOpen();
          setOpen((o) => !o);
        }}
      >
        {account ? (
          account.photo ? (
            <img className={s.avatar} src={account.photo} alt="" />
          ) : (
            <span className={s.avatar} aria-hidden="true">
              {account.name.charAt(0).toLocaleUpperCase()}
            </span>
          )
        ) : (
          <Icon icon={IconUserCircle} size={24} />
        )}
        {unseen > 0 && <span className={s.journalDot} aria-hidden="true" />}
      </button>
      <div id={menuId} className={s.journalMenu} hidden={!open}>
        {account && (
          <div className={s.journalMenuHead}>
            {account.photo ? (
              <img className={`${s.avatar} ${s.avatarLg}`} src={account.photo} alt="" />
            ) : (
              <span className={`${s.avatar} ${s.avatarLg}`} aria-hidden="true">
                {account.name.charAt(0).toLocaleUpperCase()}
              </span>
            )}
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
            <SiteLink
              className={s.journalMenuItem}
              href={href({ screen: "profile" })}
              onClick={close}
            >
              <Icon icon={IconNotebook} size={20} />
              {t("menu.journal")}
              {unseen > 0 && (
                <span className={s.journalMenuCount} data-a11y-counter="">
                  {t("menu.new", { count: unseen })}
                </span>
              )}
            </SiteLink>
          </li>
          <li>
            <SiteLink
              className={s.journalMenuItem}
              href={href({ screen: "preferences" })}
              onClick={close}
            >
              <Icon icon={IconAdjustmentsHorizontal} size={20} />
              {t("menu.prefs")}
            </SiteLink>
          </li>
          {account && (
            <li>
              <SiteLink
                className={s.journalMenuItem}
                href={href({ screen: "account" })}
                onClick={close}
              >
                <Icon icon={IconId} size={20} />
                {t("menu.account")}
              </SiteLink>
            </li>
          )}
        </ul>
        <div className={s.journalMenuSep} />
        {account ? (
          <button
            type="button"
            className={s.journalMenuItem}
            onClick={() => {
              close();
              onSignOut();
            }}
          >
            <Icon icon={IconLogout} size={20} />
            {t("menu.signOut")}
          </button>
        ) : (
          <div className={s.journalMenuPitch}>
            <p>{t("menu.pitch")}</p>
            <SiteLink className={s.linkButton} href={href({ screen: "signin" })} onClick={close}>
              <Icon icon={IconLogin2} size={18} />
              {t("menu.signIn")}
            </SiteLink>
            <SiteLink
              className={s.linkButtonGhost}
              href={href({ screen: "signup" })}
              onClick={close}
            >
              {t("menu.signUp")}
            </SiteLink>
          </div>
        )}
      </div>
    </div>
  );
}
