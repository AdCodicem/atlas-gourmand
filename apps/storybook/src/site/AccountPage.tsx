import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { Trans, useTranslation } from "react-i18next";
import {
  IconBrandApple,
  IconBrandGoogle,
  IconDownload,
  IconKey,
  IconLink,
  IconMail,
  IconTrash,
  IconX,
} from "@tabler/icons-react";
import { Button, Card } from "@atlas-gourmand/ui";
import { Icon } from "../icons";
import { formatStampDate } from "@atlas-gourmand/site/content";
import { useContent } from "./content";
import { PASSWORD_MIN, type Account, type AuthError, type FakeAuth, type Provider } from "./auth";
import type { JournalData } from "./journal";
import { ChoiceCard, JournalTabs, useListFormat } from "./journalUi";
import { SiteLink, useHref } from "./routes";
import shared from "@atlas-gourmand/site/page.module.css";
import s from "./site.module.css";

const EMAIL = "email";
const PASSWORD = "password";
const PROVIDERS = ["google", "apple"] as const;

/** A passport photo is kept small: 240 px wide, as a JPEG data URL. */
const PHOTO_WIDTH = 240;

/** A photo chosen from the device, cut to a passport photo's 35 × 45 and made small. */
function passportPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const w = PHOTO_WIDTH;
        const h = Math.round((w * 45) / 35);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d")!;
        // Cover: the photo fills the frame, centered.
        const scale = Math.max(w / img.width, h / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * « Ton compte » — who keeps the journal (name, passport photo, the day it began), how it opens
 * (address, password, Google and Apple — never down to no way in), its data to take away, and its
 * deletion behind a dialog where the reader types the word. No vermilion button here either.
 */
export function AccountPage({
  account,
  journal,
  earned,
  auth,
  onChange,
  onDeleted,
}: {
  account?: Account;
  journal: JournalData;
  earned: number;
  auth: FakeAuth;
  onChange: (account: Account) => void;
  /** The account is gone — with a copy of the journal kept on the device, or nothing */
  onDeleted: (keepCopy: boolean) => void;
}) {
  const { t } = useTranslation("account");
  const href = useHref();
  if (!account)
    return (
      <main className={shared.container}>
        <header className={s.prefsHead}>
          <h1 className={s.h1Page}>{t("page.title")}</h1>
        </header>
        <JournalTabs current="account" />
        <Card className={s.accountPitch}>
          <p>{t("page.signedOut")}</p>
          <div className={s.accountBannerActions}>
            <SiteLink className={s.linkButton} href={href({ screen: "signup" })}>
              {t("menu.signUp")}
            </SiteLink>
            <SiteLink className={s.linkButtonGhost} href={href({ screen: "signin" })}>
              {t("menu.signIn")}
            </SiteLink>
          </div>
        </Card>
      </main>
    );
  return (
    <main className={shared.container}>
      <header className={s.prefsHead}>
        <h1 className={s.h1Page}>{t("page.title")}</h1>
      </header>
      <JournalTabs current="account" />
      <Who account={account} auth={auth} onChange={onChange} />
      <Connect account={account} auth={auth} onChange={onChange} />
      <AccountSection id="data" title={t("page.data.title")} why={t("page.data.why")}>
        <div className={s.accountLine}>
          <Icon icon={IconDownload} size={20} />
          <div className={s.accountLineText}>
            <b>{t("page.data.export")}</b>
            <span className={s.authHint}>{t("page.data.exportHint")}</span>
          </div>
          <Button variant="secondary" onClick={() => exportJournal(account, journal)}>
            {t("page.data.download")}
          </Button>
        </div>
      </AccountSection>
      <Delete account={account} journal={journal} earned={earned} onDeleted={onDeleted} />
    </main>
  );
}

/** Everything the journal keeps, in one JSON file — the password left out. */
function exportJournal(account: Account, journal: JournalData) {
  const who = {
    id: account.id,
    email: account.email,
    name: account.name,
    photo: account.photo,
    since: account.since,
    providers: account.providers,
    verified: account.verified,
    passwordChanged: account.passwordChanged,
  };
  const data = JSON.stringify({ account: who, journal }, null, 2);
  const url = URL.createObjectURL(new Blob([data], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `atlas-gourmand-${account.since}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function AccountSection({
  id,
  title,
  why,
  children,
}: {
  id: string;
  title: string;
  why: string;
  children: ReactNode;
}) {
  return (
    <section className={s.prefsSection} aria-labelledby={`account-${id}-title`}>
      <div className={s.prefsIntro}>
        <h2 className={s.prefsTitle} id={`account-${id}-title`}>
          {title}
        </h2>
        <p className={s.prefsWhy}>{why}</p>
      </div>
      <div className={s.prefsBody}>{children}</div>
    </section>
  );
}

function Who({
  account,
  auth,
  onChange,
}: {
  account: Account;
  auth: FakeAuth;
  onChange: (account: Account) => void;
}) {
  const { t } = useTranslation("account");
  const { locale } = useContent();
  const [name, setName] = useState(account.name);
  const file = useRef<HTMLInputElement>(null);
  const save = (next: Account) => {
    auth.save(next);
    onChange(next);
  };
  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    try {
      save({ ...account, photo: await passportPhoto(f) });
    } catch {
      // Not a picture the browser can read: the photo stays as it was.
    }
  };
  return (
    <AccountSection id="who" title={t("page.who.title")} why={t("page.who.why")}>
      <div className={s.accountWho}>
        <div className={s.accountPhotoCol}>
          <div className={s.passportPhoto}>
            {account.photo ? (
              <img src={account.photo} alt={t("page.who.photo", { name: account.name })} />
            ) : (
              <span className={s.passportPhotoPh} aria-hidden="true">
                {t("page.who.photo", { name: account.name })}
              </span>
            )}
            <span className={s.staple} aria-hidden="true" />
          </div>
          <div className={s.accountPhotoActions}>
            <input
              ref={file}
              type="file"
              accept="image/*"
              className={s.visuallyHidden}
              tabIndex={-1}
              aria-hidden="true"
              onChange={pick}
            />
            <Button variant="secondary" size="sm" onClick={() => file.current?.click()}>
              {account.photo ? t("page.who.photoChange") : t("page.who.photoAdd")}
            </Button>
            {account.photo && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => save({ ...account, photo: undefined })}
              >
                {t("page.who.photoRemove")}
              </Button>
            )}
          </div>
        </div>
        <div className={s.accountWhoFields}>
          <div className={s.authField}>
            <label htmlFor="account-name" className={s.authLabel}>
              {t("fields.name")}
            </label>
            <input
              id="account-name"
              className={s.authInput}
              value={name}
              autoComplete="nickname"
              onChange={(e) => setName(e.target.value)}
              onBlur={() =>
                name.trim() &&
                name.trim() !== account.name &&
                save({ ...account, name: name.trim() })
              }
            />
          </div>
          <p className={s.authHint}>
            <Trans
              t={t}
              i18nKey="page.who.since"
              values={{ date: formatStampDate(account.since, locale) }}
              components={[<span key="d" className={s.handInline} />]}
            />
          </p>
        </div>
      </div>
    </AccountSection>
  );
}

/** One line of « Te connecter »: what it is, its state, and the button that changes it. */
function Line({
  icon,
  title,
  badge,
  sub,
  action,
  children,
}: {
  icon: ReactNode;
  title: ReactNode;
  badge?: string;
  sub?: ReactNode;
  action?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className={s.accountLineWrap}>
      <div className={s.accountLine}>
        {icon}
        <div className={s.accountLineText}>
          <span>
            <b>{title}</b> {badge && <span className={s.accountBadge}>{badge}</span>}
          </span>
          {sub && <span className={s.authHint}>{sub}</span>}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

function Connect({
  account,
  auth,
  onChange,
}: {
  account: Account;
  auth: FakeAuth;
  onChange: (account: Account) => void;
}) {
  const { t } = useTranslation("account");
  const { locale } = useContent();
  const [editing, setEditing] = useState<"email" | "password">();
  const [value, setValue] = useState("");
  const [error, setError] = useState<AuthError>();
  const [providerError, setProviderError] = useState<Provider>();
  const open = (what: "email" | "password") => {
    setEditing(what);
    setValue(what === "email" ? account.email : "");
    setError(undefined);
  };
  const submit = () => {
    const result =
      editing === "email" ? auth.changeEmail(account, value) : auth.changePassword(account, value);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onChange(result.account);
    setEditing(undefined);
  };
  const editor = (what: "email" | "password") =>
    editing === what && (
      <form
        className={s.accountEditor}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div className={s.authField}>
          <label htmlFor={`account-${what}`} className={s.authLabel}>
            {what === "email" ? t("page.connect.newEmail") : t("page.connect.newPassword")}
          </label>
          <input
            id={`account-${what}`}
            className={s.authInput}
            type={what === "email" ? "email" : "password"}
            autoComplete={what === "email" ? "email" : "new-password"}
            value={value}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `account-${what}-error` : undefined}
            onChange={(e) => setValue(e.target.value)}
          />
          {error && (
            <span className={s.authError} id={`account-${what}-error`}>
              {t(`errors.${error}`, { min: PASSWORD_MIN })}
            </span>
          )}
        </div>
        <div className={s.accountEditorActions}>
          <Button type="submit" variant="secondary" size="sm">
            {t("page.connect.save")}
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(undefined)}>
            {t("page.connect.cancel")}
          </Button>
        </div>
      </form>
    );
  const provider = (p: Provider) => {
    const linked = account.providers[p];
    return (
      <Line
        key={p}
        icon={<Icon icon={p === "google" ? IconBrandGoogle : IconBrandApple} size={20} />}
        title={t(`providers.${p}`)}
        badge={linked ? t("page.connect.linked") : undefined}
        sub={linked ?? t("page.connect.unlinked")}
        action={
          linked ? (
            <Button
              variant="ghost"
              onClick={() => {
                const r = auth.unlink(account, p);
                if (r.ok) {
                  onChange(r.account);
                  setProviderError(undefined);
                } else setProviderError(p);
              }}
            >
              {t("page.connect.unlink")}
            </Button>
          ) : (
            <Button
              variant="secondary"
              icon={<Icon icon={IconLink} />}
              onClick={() => onChange(auth.link(account, p))}
            >
              {t("page.connect.link")}
            </Button>
          )
        }
      >
        {providerError === p && (
          <p className={s.authError} role="alert">
            {t("errors.last-method")}
          </p>
        )}
      </Line>
    );
  };
  const emailEditor = editor(EMAIL);
  const passwordEditor = editor(PASSWORD);
  const providerLines = PROVIDERS.map(provider);
  return (
    <AccountSection id="connect" title={t("page.connect.title")} why={t("page.connect.why")}>
      <Line
        icon={<Icon icon={IconMail} size={20} />}
        title={<span translate="no">{account.email}</span>}
        badge={account.verified ? t("page.connect.verified") : t("page.connect.pending")}
        sub={t("page.connect.emailNote")}
        action={
          editing !== "email" && (
            <Button variant="secondary" onClick={() => open("email")}>
              {t("page.connect.change")}
            </Button>
          )
        }
      >
        {emailEditor}
      </Line>
      <Line
        icon={<Icon icon={IconKey} size={20} />}
        title={t("page.connect.password")}
        sub={
          account.password && account.passwordChanged
            ? t("page.connect.passwordChanged", {
                date: formatStampDate(account.passwordChanged, locale),
              })
            : t("page.connect.passwordNone")
        }
        action={
          editing !== "password" && (
            <Button variant="secondary" onClick={() => open("password")}>
              {account.password ? t("page.connect.change") : t("page.connect.choose")}
            </Button>
          )
        }
      >
        {passwordEditor}
      </Line>
      {providerLines}
      <p className={s.authHint}>{t("page.connect.note")}</p>
    </AccountSection>
  );
}

/** Deleting the account: a modal dialog, the word typed, a copy kept on the device or not. */
function Delete({
  account,
  journal,
  earned,
  onDeleted,
}: {
  account: Account;
  journal: JournalData;
  earned: number;
  onDeleted: (keepCopy: boolean) => void;
}) {
  const { t } = useTranslation("account");
  const list = useListFormat();
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [keep, setKeep] = useState(true);
  const [typed, setTyped] = useState("");
  const word = t("page.delete.word");
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  const parts = [
    journal.cooked.length && t("page.delete.stamps", { count: journal.cooked.length }),
    earned && t("page.delete.labels", { count: earned }),
    journal.favorites.length && t("page.delete.favorites", { count: journal.favorites.length }),
  ].filter((p): p is string => !!p);
  const what = list(parts);
  return (
    <AccountSection id="delete" title={t("page.delete.title")} why={t("page.delete.why")}>
      <button
        ref={opener}
        type="button"
        className={s.dangerButton}
        onClick={() => {
          setTyped("");
          setOpen(true);
        }}
      >
        <Icon icon={IconTrash} size={18} />
        {t("page.delete.button")}
      </button>
      <dialog
        ref={dialog}
        className={s.accountDialog}
        aria-labelledby="delete-title"
        onClose={() => {
          setOpen(false);
          opener.current?.focus();
        }}
      >
        <button
          type="button"
          className={s.accountDialogClose}
          aria-label={t("page.delete.close")}
          onClick={() => setOpen(false)}
        >
          <Icon icon={IconX} size={20} />
        </button>
        <h2 id="delete-title" className={s.prefsTitle} tabIndex={-1}>
          {t("page.delete.dialogTitle", { name: account.name })}
        </h2>
        <p>
          {parts.length > 0
            ? t("page.delete.dialogText", {
                what: what.charAt(0).toLocaleUpperCase() + what.slice(1),
              })
            : t("page.delete.dialogEmpty")}
        </p>
        <fieldset className={s.prefsSet}>
          <legend className={s.prefsLegend}>{t("page.delete.here")}</legend>
          <div className={s.prefsRadios}>
            {[true, false].map((k) => (
              <ChoiceCard
                key={String(k)}
                name="keep"
                checked={keep === k}
                onChange={() => setKeep(k)}
                title={k ? t("page.delete.keep") : t("page.delete.wipe")}
                hint={k ? t("page.delete.keepHint") : t("page.delete.wipeHint")}
              />
            ))}
          </div>
        </fieldset>
        <div className={s.authField}>
          <label htmlFor="delete-confirm" className={s.authLabel}>
            {t("page.delete.confirmLabel", { word })}
          </label>
          <input
            id="delete-confirm"
            className={s.authInput}
            value={typed}
            autoComplete="off"
            onChange={(e) => setTyped(e.target.value)}
          />
        </div>
        <div className={s.accountEditorActions}>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            {t("page.delete.cancel")}
          </Button>
          <button
            type="button"
            className={s.dangerButton}
            disabled={typed.trim().toLocaleLowerCase() !== word.toLocaleLowerCase()}
            onClick={() => {
              setOpen(false);
              onDeleted(keep);
            }}
          >
            {t("page.delete.confirm")}
          </button>
        </div>
      </dialog>
    </AccountSection>
  );
}
