import { useEffect, useRef, useState, type FormEvent, type ReactNode, type Ref } from "react";
import { Trans, useTranslation } from "react-i18next";
import {
  IconAlertTriangle,
  IconBrandApple,
  IconBrandGoogle,
  IconCheck,
  IconClockPause,
  IconEye,
  IconEyeOff,
  IconLogin2,
  IconMailOpened,
} from "@tabler/icons-react";
import { Button, Card } from "@atlas-gourmand/ui";
import { Icon } from "../icons";
import { PASSWORD_MIN, type AuthError, type Provider } from "./auth";
import { DEMO_EMAIL, DEMO_PASSWORD } from "./demoAccount";
import { SiteLink, useHref } from "./routes";
import shared from "@atlas-gourmand/site/page.module.css";
import s from "./site.module.css";

/** What the sign-in pages ask of the app — each answers with an error, or nothing once it worked. */
export interface AuthActions {
  signIn: (email: string, password: string) => AuthError | undefined;
  withProvider: (provider: Provider) => void;
  signUp: (fields: { name: string; email: string; password: string }) => AuthError | undefined;
  /** Sends the reset link — the mockup hands back its token instead of mailing it */
  requestReset: (email: string) => string;
  /** The reset link followed is still good */
  resetValid: () => boolean;
  resetPassword: (password: string) => AuthError | undefined;
}

const PROVIDERS = ["google", "apple"] as const;

/** Google and Apple: secondary buttons of the same weight — the page's vermilion one signs in. */
function Providers({ actions }: { actions: AuthActions }) {
  const { t } = useTranslation("account");
  return (
    <div className={s.authProviders}>
      {PROVIDERS.map((p) => (
        <Button
          key={p}
          variant="secondary"
          full
          icon={<Icon icon={p === "google" ? IconBrandGoogle : IconBrandApple} />}
          onClick={() => actions.withProvider(p)}
        >
          {t("continueWith", { provider: t(`providers.${p}`) })}
        </Button>
      ))}
    </div>
  );
}

/** A password field with its eye — the name says what pressing it does. */
function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  invalid,
  describedBy,
  inputRef,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete: string;
  invalid?: boolean;
  describedBy?: string;
  inputRef?: Ref<HTMLInputElement>;
}) {
  const { t } = useTranslation("account");
  const [shown, setShown] = useState(false);
  return (
    <div className={s.authField}>
      <label htmlFor={id} className={s.authLabel}>
        {label}
      </label>
      <div className={s.authPassword}>
        <input
          ref={inputRef}
          id={id}
          className={s.authInput}
          type={shown ? "text" : "password"}
          value={value}
          autoComplete={autoComplete}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          onChange={(e) => onChange(e.target.value)}
        />
        <button
          type="button"
          className={s.authEye}
          aria-label={shown ? t("fields.hide") : t("fields.show")}
          aria-pressed={shown}
          onClick={() => setShown((v) => !v)}
        >
          <Icon icon={shown ? IconEyeOff : IconEye} size={20} />
        </button>
      </div>
    </div>
  );
}

/** A plain field of the sign-in pages, its error or hint tied to it. */
function TextField({
  id,
  label,
  value,
  onChange,
  type = "text",
  autoComplete,
  error,
  hint,
  inputRef,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  autoComplete?: string;
  error?: ReactNode;
  hint?: string;
  inputRef?: Ref<HTMLInputElement>;
}) {
  return (
    <div className={s.authField}>
      <label htmlFor={id} className={s.authLabel}>
        {label}
      </label>
      <input
        ref={inputRef}
        id={id}
        className={s.authInput}
        type={type}
        value={value}
        autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        onChange={(e) => onChange(e.target.value)}
      />
      {error ? (
        <span className={s.authError} id={`${id}-error`}>
          <Icon icon={IconAlertTriangle} size={16} />
          <span>{error}</span>
        </span>
      ) : (
        hint && (
          <span className={s.authHint} id={`${id}-hint`}>
            {hint}
          </span>
        )
      )}
    </div>
  );
}

/** « Ce que ton carnet garde » — a note pasted beside the form. */
function Keeps() {
  const { t } = useTranslation("account");
  const keys = ["stamps", "labels", "favorites", "list", "diet"] as const;
  return (
    <Card className={s.authKeeps} tilt={-1.5}>
      <span className={s.eyebrow}>{t("signIn.keepsTitle")}</span>
      <ul className={s.authKeepsList}>
        {keys.map((k) => (
          <li key={k}>{t(`signIn.keeps.${k}`)}</li>
        ))}
      </ul>
      <p className={s.authKeepsNote}>{t("signIn.keepsNote")}</p>
    </Card>
  );
}

/** How long a password still has to grow, or that it is long enough. */
function usePasswordHint(password: string) {
  const { t } = useTranslation("account");
  const left = PASSWORD_MIN - password.length;
  return left > 0
    ? { ok: false, text: t("fields.passwordLeft", { count: left, min: PASSWORD_MIN }) }
    : { ok: true, text: t("fields.passwordOk") };
}

/**
 * Signing in — its own page, never a modal: Google and Apple, or the address and the password;
 * one message for a wrong pair, never which of the two. « Mot de passe oublié » and the page the
 * reset link leads to are views of it. After a session that ran out, a banner says so, and the
 * reader goes back where they were.
 */
export function SignIn({
  view,
  expired,
  actions,
  onView,
}: {
  view: "signin" | "forgot" | "reset";
  expired: boolean;
  actions: AuthActions;
  onView: (view: "signin" | "forgot" | "reset") => void;
}) {
  return (
    <main className={`${shared.container} ${s.authPage}`}>
      {view === "signin" && <SignInForm expired={expired} actions={actions} />}
      {view === "forgot" && <Forgot actions={actions} onView={onView} />}
      {view === "reset" && <Reset actions={actions} />}
      <Keeps />
    </main>
  );
}

function SignInForm({ expired, actions }: { expired: boolean; actions: AuthActions }) {
  const { t } = useTranslation("account");
  const href = useHref();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<AuthError>();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError(actions.signIn(email, password));
  };
  return (
    <Card className={s.authCard}>
      {expired && (
        <div className={s.accountBanner} data-kind="info" role="status">
          <Icon icon={IconClockPause} size={20} />
          <p>{t("signIn.expired")}</p>
        </div>
      )}
      <div>
        <h1 className={s.h1Page}>{t("signIn.title")}</h1>
        <p className={s.lead}>{t("signIn.lede")}</p>
      </div>
      <Providers actions={actions} />
      <div className={s.authOr}>{t("or")}</div>
      {error && (
        <div className={s.accountBanner} data-kind="error" role="alert">
          <Icon icon={IconAlertTriangle} size={20} />
          <p>{t(`errors.${error}`, { min: PASSWORD_MIN })}</p>
        </div>
      )}
      <form className={s.authForm} onSubmit={submit} noValidate>
        <TextField
          id="signin-email"
          label={t("fields.email")}
          type="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
        />
        <div className={s.authField}>
          <PasswordField
            id="signin-password"
            label={t("fields.password")}
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
            invalid={!!error}
          />
          <SiteLink className={s.authSmallLink} href={href({ screen: "forgot" })}>
            {t("signIn.forgot")}
          </SiteLink>
        </div>
        <Button type="submit" full icon={<Icon icon={IconLogin2} />}>
          {t("signIn.submit")}
        </Button>
      </form>
      <p className={s.authFoot}>
        <Trans
          t={t}
          i18nKey="signIn.noAccount"
          components={[<SiteLink key="up" href={href({ screen: "signup" })} />]}
        />
      </p>
      <div className={s.authDemo}>
        <span>{t("signIn.demo")}</span>
        <button
          type="button"
          className={s.authSmallLink}
          onClick={() => {
            setEmail(DEMO_EMAIL);
            setPassword(DEMO_PASSWORD);
          }}
        >
          {t("signIn.demoFill")}
        </button>
      </div>
    </Card>
  );
}

function Forgot({
  actions,
  onView,
}: {
  actions: AuthActions;
  onView: (view: "signin" | "forgot" | "reset") => void;
}) {
  const { t } = useTranslation("account");
  const href = useHref();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState<string>();
  const [error, setError] = useState<AuthError>();
  const send = (e?: FormEvent) => {
    e?.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("email-invalid");
      return;
    }
    setError(undefined);
    actions.requestReset(email.trim());
    setSent(email.trim());
  };
  if (sent)
    return (
      <Card className={s.authCard} role="status">
        <Icon icon={IconMailOpened} size={32} />
        <h1 className={s.h1Page}>{t("forgot.sentTitle")}</h1>
        <p>
          <Trans
            t={t}
            i18nKey="forgot.sent"
            values={{ email: sent }}
            components={[<b key="m" />]}
          />
        </p>
        <p className={s.authHint}>{t("forgot.resend")}</p>
        <Button variant="secondary" onClick={() => send()}>
          {t("forgot.resendButton")}
        </Button>
        <div className={s.authDemo}>
          <span>{t("forgot.demo")}</span>
          <button type="button" className={s.authSmallLink} onClick={() => onView("reset")}>
            {t("forgot.demoOpen")}
          </button>
        </div>
      </Card>
    );
  return (
    <Card className={s.authCard}>
      <h1 className={s.h1Page}>{t("forgot.title")}</h1>
      <p className={s.lead}>{t("forgot.text")}</p>
      <form className={s.authForm} onSubmit={send} noValidate>
        <TextField
          id="forgot-email"
          label={t("fields.email")}
          type="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
          error={error && t(`errors.${error}`, { min: PASSWORD_MIN })}
        />
        <Button type="submit" full>
          {t("forgot.submit")}
        </Button>
      </form>
      <SiteLink className={s.authSmallLink} href={href({ screen: "signin" })}>
        {t("forgot.back")}
      </SiteLink>
    </Card>
  );
}

function Reset({ actions }: { actions: AuthActions }) {
  const { t } = useTranslation("account");
  const href = useHref();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<AuthError>();
  const [valid] = useState(() => actions.resetValid());
  const hint = usePasswordHint(password);
  if (!valid || error === "link-expired")
    return (
      <Card className={s.authCard}>
        <h1 className={s.h1Page}>{t("reset.expiredTitle")}</h1>
        <p>{t("reset.expired")}</p>
        <SiteLink className={s.linkButton} href={href({ screen: "forgot" })}>
          {t("reset.again")}
        </SiteLink>
      </Card>
    );
  return (
    <Card className={s.authCard}>
      <h1 className={s.h1Page}>{t("reset.title")}</h1>
      <form
        className={s.authForm}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          setError(actions.resetPassword(password));
        }}
      >
        <PasswordField
          id="reset-password"
          label={t("reset.label")}
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          invalid={!!error}
          describedBy="reset-password-hint"
        />
        <span id="reset-password-hint" className={hint.ok ? s.authOk : s.authHint}>
          {hint.ok && <Icon icon={IconCheck} size={16} />}
          {error ? t(`errors.${error}`, { min: PASSWORD_MIN }) : hint.text}
        </span>
        <Button type="submit" full>
          {t("reset.submit")}
        </Button>
      </form>
    </Card>
  );
}

/**
 * Creating a journal — what was stamped on the device goes straight in. Errors sit under their
 * field, tied to it; the focus goes to the first field in error.
 */
export function SignUp({ actions }: { actions: AuthActions }) {
  const { t } = useTranslation("account");
  const href = useHref();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<AuthError>();
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const hint = usePasswordHint(password);
  // The first field in error takes the focus.
  useEffect(() => {
    if (!error) return;
    const field =
      error === "name-missing" ? nameRef : error === "password-short" ? passwordRef : emailRef;
    field.current?.focus();
  }, [error]);
  const fieldError = (for_: AuthError[]) =>
    error && for_.includes(error) ? (
      error === "email-taken" ? (
        <Trans
          t={t}
          i18nKey="errors.email-taken"
          components={[<SiteLink key="in" href={href({ screen: "signin" })} />]}
        />
      ) : (
        t(`errors.${error}`, { min: PASSWORD_MIN })
      )
    ) : undefined;
  return (
    <main className={`${shared.container} ${s.authPage}`}>
      <Card className={s.authCard}>
        <div>
          <h1 className={s.h1Page}>{t("signUp.title")}</h1>
          <p className={s.lead}>{t("signUp.lede")}</p>
        </div>
        <Providers actions={actions} />
        <div className={s.authOr}>{t("or")}</div>
        <form
          className={s.authForm}
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            setError(actions.signUp({ name, email, password }));
          }}
        >
          <TextField
            id="signup-name"
            label={t("fields.name")}
            autoComplete="nickname"
            value={name}
            onChange={setName}
            hint={t("fields.nameHint")}
            error={fieldError(["name-missing"])}
            inputRef={nameRef}
          />
          <TextField
            id="signup-email"
            label={t("fields.email")}
            type="email"
            autoComplete="email"
            value={email}
            onChange={setEmail}
            error={fieldError(["email-invalid", "email-taken"])}
            inputRef={emailRef}
          />
          <div className={s.authField}>
            <PasswordField
              id="signup-password"
              label={t("fields.password")}
              value={password}
              onChange={setPassword}
              autoComplete="new-password"
              invalid={error === "password-short"}
              describedBy="signup-password-hint"
              inputRef={passwordRef}
            />
            <span
              id="signup-password-hint"
              className={hint.ok ? s.authOk : error === "password-short" ? s.authError : s.authHint}
            >
              {hint.ok && <Icon icon={IconCheck} size={16} />}
              {hint.text}
            </span>
          </div>
          <Button type="submit" full>
            {t("signUp.submit")}
          </Button>
        </form>
        <p className={s.authHint}>{t("signUp.terms")}</p>
        <p className={s.authFoot}>
          <Trans
            t={t}
            i18nKey="signUp.haveAccount"
            components={[<SiteLink key="in" href={href({ screen: "signin" })} />]}
          />
        </p>
      </Card>
      <Keeps />
    </main>
  );
}
