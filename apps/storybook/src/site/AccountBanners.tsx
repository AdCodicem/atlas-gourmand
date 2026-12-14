import { useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { IconCircleCheck, IconInfoCircle, IconMailForward, IconX } from "@tabler/icons-react";
import { LuggageLabel } from "@atlas-gourmand/ui";
import { Icon } from "../icons";
import type { Account } from "./auth";
import { labelOf, labelPicture } from "./labels";
import { useLabelWords, useListFormat } from "./journalUi";
import { SiteLink, useHref } from "./routes";
import shared from "@atlas-gourmand/site/page.module.css";
import s from "./site.module.css";

/** What a banner under the header says, once, on the page it came with. */
export type Notice =
  | { kind: "welcome"; name: string }
  | { kind: "merged"; name: string; stamps: number; lines: number; labels: number }
  | { kind: "signedOut" }
  | { kind: "deleted" };

/**
 * The banners under the header: the address to confirm (on every page, until it is), and what just
 * happened — the device's journal joined to the account, a sign-out, a deletion.
 */
export function AccountBanners({
  account,
  notice,
  onDismiss,
  onVerify,
}: {
  account?: Account;
  notice?: Notice;
  onDismiss: () => void;
  onVerify: () => void;
}) {
  const { t } = useTranslation("account");
  const href = useHref();
  const list = useListFormat();
  const [resent, setResent] = useState(false);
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
        : notice?.kind === "signedOut"
          ? t("banners.signedOut")
          : notice?.kind === "deleted"
            ? t("banners.deleted")
            : undefined;
  if (!said && !(account && !account.verified)) return null;
  return (
    <div className={`${shared.container} ${s.accountBanners}`}>
      {account && !account.verified && (
        <div className={s.accountBanner} data-kind="info" role="status">
          <Icon icon={IconMailForward} size={20} />
          <div className={s.accountBannerBody}>
            <p>
              <Trans
                t={t}
                i18nKey="banners.verify"
                values={{ email: account.email }}
                components={[<b key="e" translate="no" />]}
              />
            </p>
            <div className={s.accountBannerActions}>
              <button
                type="button"
                className={s.authSmallLink}
                disabled={resent}
                onClick={() => setResent(true)}
              >
                {t("banners.verifyResend")}
              </button>
              <button type="button" className={s.authSmallLink} onClick={onVerify}>
                {t("banners.verifyDemo")}
              </button>
              <SiteLink className={s.authSmallLink} href={href({ screen: "account" })}>
                {t("banners.verifyChange")}
              </SiteLink>
            </div>
          </div>
        </div>
      )}
      {said && (
        <div
          className={s.accountBanner}
          data-kind={notice?.kind === "merged" || notice?.kind === "welcome" ? "done" : "plain"}
          role="status"
        >
          <Icon
            icon={
              notice?.kind === "merged" || notice?.kind === "welcome"
                ? IconCircleCheck
                : IconInfoCircle
            }
            size={20}
          />
          <p className={s.accountBannerBody}>{said}</p>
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

/**
 * A label just earned: it slides in and sticks at the foot of the page — still under « Mouvement
 * réduit » —, announced to a screen reader, with a way to see it and one to close it.
 */
export function LabelToast({
  id,
  onSee,
  onClose,
}: {
  id: string;
  onSee: () => void;
  onClose: () => void;
}) {
  const { t } = useTranslation("labels");
  const words = useLabelWords();
  const label = labelOf(id)!;
  const title = words.title(id);
  return (
    <div className={s.labelToast} role="status">
      <LuggageLabel
        name={title}
        shape={label.shape}
        ink={label.ink}
        seed={label.id}
        {...labelPicture(id)}
        width={72}
        tilt={-6}
      />
      <div className={s.labelToastText}>
        <span className={s.eyebrow}>{t("toast.kicker")}</span>
        <span className={s.labelToastTitle}>{title}</span>
        <span className={s.authHint}>{words.done(id)}</span>
      </div>
      <button type="button" className={s.authSmallLink} onClick={onSee}>
        {t("toast.see")}
      </button>
      <button
        type="button"
        className={s.bannerClose}
        aria-label={t("toast.close")}
        onClick={onClose}
      >
        <Icon icon={IconX} size={18} />
      </button>
    </div>
  );
}
