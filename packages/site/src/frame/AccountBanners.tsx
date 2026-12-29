import { useState, type ReactNode } from "react";
import { Trans, useTranslation } from "react-i18next";
import { IconCircleCheck, IconInfoCircle, IconMailForward, IconX } from "@tabler/icons-react";
import { grammarOf, Link, LuggageLabel } from "@atlas-gourmand/ui";
import { Icon } from "../icons";
import { SITE_NS, useSiteTranslation } from "../i18n";
import type { Account } from "../account";
import type { MergeReport } from "../journal";
import type { LabelEntry } from "../slices/journal";
import { useHrefOf } from "./Header";
import shared from "../screens/page.module.css";
import s from "./frame.module.css";

/** What a banner under the header says, once, on the page it came with. */
export type Notice =
  | { kind: "welcome"; name: string }
  | ({ kind: "merged"; name: string } & MergeReport)
  /** Signed in, but the device's journal couldn't join the account's yet: it will */
  | { kind: "waiting"; name: string }
  | { kind: "signedOut" }
  | { kind: "deleted" }
  /** A change the account's service refused: the journal is back to what the account holds */
  | { kind: "refused" };

export interface AccountBannersProps {
  account?: Pick<Account, "pendingEmail">;
  notice?: Notice;
  onDismiss: () => void;
  /** Sends the new address's confirmation link again */
  onResend?: () => void;
  /** What the mockup adds to the address's banner — it confirms the address in place */
  demo?: ReactNode;
}

/**
 * The banners under the header: a new address to confirm (on every page, until it is — the old one
 * stays in force meanwhile), and what just happened — the device's journal joined to the account, a
 * sign-out, a deletion.
 */
export function AccountBanners({
  account,
  notice,
  onDismiss,
  onResend,
  demo,
}: AccountBannersProps) {
  const { t, lang } = useSiteTranslation();
  const { t: tt } = useTranslation(SITE_NS);
  const hrefIn = useHrefOf();
  const [resent, setResent] = useState(false);
  const list = (items: string[]) => grammarOf(lang).list(items);
  const said =
    notice?.kind === "merged"
      ? t("banners.merged", {
          name: notice.name,
          what: list(
            [
              notice.stamps && t("banners.stamps", { count: notice.stamps }),
              notice.labels && t("banners.labels", { count: notice.labels }),
              notice.lines && t("banners.lines", { count: notice.lines }),
            ].filter((p): p is string => !!p),
          ),
        })
      : notice?.kind === "welcome"
        ? t("banners.welcome", { name: notice.name })
        : notice?.kind === "waiting"
          ? t("banners.waiting", { name: notice.name })
          : notice?.kind === "signedOut"
            ? t("banners.signedOut")
            : notice?.kind === "deleted"
              ? t("banners.deleted")
              : notice?.kind === "refused"
                ? t("banners.refused")
                : undefined;
  const pending = account?.pendingEmail;
  if (!said && !pending) return null;
  const done = notice?.kind === "merged" || notice?.kind === "welcome";
  return (
    <div className={`${shared.container} ${s.accountBanners}`}>
      {pending && (
        <div className={shared.accountBanner} data-kind="info" role="status">
          <Icon icon={IconMailForward} size={20} />
          <div className={shared.accountBannerBody}>
            <p>
              <Trans
                t={tt}
                i18nKey="banners.verify"
                values={{ email: pending }}
                components={[<b key="e" translate="no" />]}
              />
            </p>
            <div className={shared.accountBannerActions}>
              {onResend && (
                <button
                  type="button"
                  className={shared.smallLink}
                  disabled={resent}
                  onClick={() => {
                    setResent(true);
                    onResend();
                  }}
                >
                  {t("banners.verifyResend")}
                </button>
              )}
              {demo}
              <Link className={shared.smallLink} href={hrefIn({ screen: "account" }, lang)}>
                {t("banners.verifyChange")}
              </Link>
            </div>
          </div>
        </div>
      )}
      {said && (
        <div className={shared.accountBanner} data-kind={done ? "done" : "plain"} role="status">
          <Icon icon={done ? IconCircleCheck : IconInfoCircle} size={20} />
          <p className={shared.accountBannerBody}>{said}</p>
          <button
            type="button"
            className={s.bannerClose}
            aria-label={t("banners.close")}
            onClick={onDismiss}
          >
            <Icon icon={IconX} size={18} />
          </button>
        </div>
      )}
    </div>
  );
}

export interface LabelToastProps {
  /** The label just earned */
  label: LabelEntry;
  onSee: () => void;
  onClose: () => void;
}

/**
 * A label just earned: it slides in and sticks at the foot of the page — still under « Mouvement
 * réduit » —, announced to a screen reader, with a way to see it and one to close it.
 */
export function LabelToast({ label, onSee, onClose }: LabelToastProps) {
  const { t } = useSiteTranslation();
  return (
    <div className={s.labelToast} role="status">
      <LuggageLabel
        name={label.title}
        shape={label.shape}
        ink={label.ink}
        seed={label.id}
        {...(label.picture && { image: label.picture, imageAlt: "" })}
        width={72}
        tilt={-6}
      />
      <div className={s.labelToastText}>
        <span className={shared.eyebrow}>{t("labelToast.kicker")}</span>
        <span className={s.labelToastTitle}>{label.title}</span>
        <span className={shared.hint}>{label.done}</span>
      </div>
      <button type="button" className={shared.smallLink} onClick={onSee}>
        {t("labelToast.see")}
      </button>
      <button
        type="button"
        className={s.bannerClose}
        aria-label={t("labelToast.close")}
        onClick={onClose}
      >
        <Icon icon={IconX} size={18} />
      </button>
    </div>
  );
}
