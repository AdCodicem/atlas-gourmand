import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
  type Ref,
} from "react";
import { Trans, useTranslation } from "react-i18next";
import {
  IconAlertTriangle,
  IconBrandGoogle,
  IconCheck,
  IconClockPause,
  IconDownload,
  IconEye,
  IconEyeOff,
  IconKey,
  IconLink,
  IconLogin2,
  IconMail,
  IconMailOpened,
  IconTrash,
  IconX,
} from "@tabler/icons-react";
import { Button, ButtonLink, Card, Link, useUiTranslation } from "@atlas-gourmand/ui";
import { Icon } from "../icons";
import { useHrefOf } from "../frame/Header";
import { useSiteTranslation } from "../i18n";
import { formatStampDate, type JournalData } from "../journal";
import {
  checkEmail,
  PASSWORD_MIN,
  type Account,
  type AccountService,
  type AuthError,
  type AuthFailure,
  type Opened,
} from "../account";
import type { Route } from "../paths";
import { ChoiceCard, JournalTabs, PrefsSection } from "./Journal";
import shared from "./page.module.css";
import j from "./journal.module.css";
import a from "./account.module.css";

/*
 * The account's pages — sign-in, sign-up, the forgotten password, the new password, the address's
 * confirmation, and « Ton compte ». Each calls the account's service (`AccountService`) and hands
 * the app what opened: the app merges the device's journal, says what came and goes back where the
 * reader was. Never a modal: each is a page. What the mockup adds — its demo account, the links it
 * shows instead of mailing them — comes through `demo` slots, absent on the site.
 */

/** How long a request runs before the page says the journal is waking (ADR 0020). */
const WAKING_MS = 3000;

/** A request under way, and whether it has run long enough to say the journal is waking. */
function useRequest() {
  const [pending, setPending] = useState(false);
  const [waking, setWaking] = useState(false);
  const run = async <T,>(request: () => Promise<T>): Promise<T> => {
    setPending(true);
    const timer = setTimeout(() => setWaking(true), WAKING_MS);
    try {
      return await request();
    } finally {
      clearTimeout(timer);
      setPending(false);
      setWaking(false);
    }
  };
  return { pending, waking, run };
}

/** An error's words, with what they count. */
function useErrorWords(): (failure: Pick<AuthFailure, "error" | "retryAfter">) => string {
  const { t } = useTranslation("account");
  return ({ error, retryAfter }) =>
    t(`errors.${error}`, { min: PASSWORD_MIN, count: retryAfter ?? 15 });
}

/** An answer that failed, kept to be said. */
type Failure = Pick<AuthFailure, "error" | "retryAfter">;

/** A banner at the head of a card: an error, a status. */
function Banner({
  kind,
  icon,
  children,
}: {
  kind: "info" | "error";
  icon: typeof IconAlertTriangle;
  children: ReactNode;
}) {
  return (
    <div
      className={shared.accountBanner}
      data-kind={kind}
      role={kind === "error" ? "alert" : "status"}
    >
      <Icon icon={icon} size={20} />
      <p>{children}</p>
    </div>
  );
}

/** The refusals of the check for robots: they belong to the sending, not to a field. */
const isRobotError = (error: AuthError | undefined) =>
  error === "robot" || error === "robot-unavailable";

/**
 * What a form that sends an email holds under its button: the place of the check for robots, when
 * the app has one, and why the sending failed.
 */
function Sending({ check, error }: { check?: ReactNode; error?: AuthError }) {
  const say = useErrorWords();
  return (
    <>
      {check}
      <div role="alert">
        {error && (
          <p className={a.authError}>
            <Icon icon={IconAlertTriangle} size={16} />
            {say({ error })}
          </p>
        )}
      </div>
    </>
  );
}

/** « Continuer avec Google » — a link to the service, or (the mockup) a sign-in run in place. */
function GoogleButton({
  service,
  returnTo,
  onOpened,
}: {
  service: AccountService;
  returnTo: string;
  onOpened: (account: Account) => void;
}) {
  const { t } = useTranslation("account");
  const way = service.google(returnTo);
  const label = t("continueWith", { provider: t("providers.google") });
  const icon = <Icon icon={IconBrandGoogle} />;
  return (
    <div className={a.authProviders}>
      {"href" in way ? (
        <ButtonLink variant="secondary" full icon={icon} href={way.href}>
          {label}
        </ButtonLink>
      ) : (
        <Button
          variant="secondary"
          full
          icon={icon}
          onClick={async () => {
            const r = await way.run();
            if (r.ok) onOpened(r.account);
          }}
        >
          {label}
        </Button>
      )}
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
    <div className={a.authField}>
      <label htmlFor={id} className={a.authLabel}>
        {label}
      </label>
      <div className={a.authPassword}>
        <input
          ref={inputRef}
          id={id}
          className={a.authInput}
          type={shown ? "text" : "password"}
          value={value}
          autoComplete={autoComplete}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          onChange={(e) => onChange(e.target.value)}
        />
        <button
          type="button"
          className={a.authEye}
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
    <div className={a.authField}>
      <label htmlFor={id} className={a.authLabel}>
        {label}
      </label>
      <input
        ref={inputRef}
        id={id}
        className={a.authInput}
        type={type}
        value={value}
        autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        onChange={(e) => onChange(e.target.value)}
      />
      {error ? (
        <span className={a.authError} id={`${id}-error`}>
          <Icon icon={IconAlertTriangle} size={16} />
          <span>{error}</span>
        </span>
      ) : (
        hint && (
          <span className={shared.hint} id={`${id}-hint`}>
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
    <Card className={a.authKeeps} tilt={-1.5}>
      <span className={shared.eyebrow}>{t("signIn.keepsTitle")}</span>
      <ul className={a.authKeepsList}>
        {keys.map((k) => (
          <li key={k}>{t(`signIn.keeps.${k}`)}</li>
        ))}
      </ul>
      <p className={a.authKeepsNote}>{t("signIn.keepsNote")}</p>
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
 * A sign-in page's frame: its card, and the note of what the journal keeps beside it. The reader's
 * first gesture on it (the focus entering it) wakes the service, not its display: a crawler that
 * only reads the page wakes nothing.
 */
function AuthPage({ service, children }: { service?: AccountService; children: ReactNode }) {
  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- the focus going through wakes the service: nothing here to operate
    <main
      id="contenu"
      className={`${shared.container} ${a.authPage}`}
      onFocus={() => service?.wake?.()}
    >
      {children}
      <Keeps />
    </main>
  );
}

/** What every sign-in page takes. */
export interface AuthScreenProps {
  /** The account's service — none where there is no account to open (a build without the API) */
  service?: AccountService;
  /** A session opened: the app merges the device's journal and goes back where the reader was */
  onOpened: (account: Account) => void;
}

/** Signing in isn't possible here: the journal works on the device all the same. */
function Unavailable() {
  const { t } = useTranslation("account");
  return (
    <AuthPage>
      <Card className={a.authCard}>
        <h1 className={shared.h1Page}>{t("signIn.title")}</h1>
        <p>{t("signIn.unavailable")}</p>
      </Card>
    </AuthPage>
  );
}

/** Why a sign-in with Google came back without a session, as the API's return says it (`?error=`). */
export type GoogleError = "google" | "google-unavailable";

export interface SignInProps extends AuthScreenProps {
  /** A session ran out: the page says so, and signing in goes back where the reader was */
  expired?: boolean;
  /** The page a sign-in with Google comes back to */
  returnTo?: Route;
  /**
   * A sign-in with Google that came back without a session: Google refused or didn't vouch for the
   * address (`google`), or signing in with Google isn't offered here (`google-unavailable`)
   */
  googleError?: GoogleError;
  /** What the mockup adds under the form — it fills in its demo account */
  demo?: (fill: (email: string, password: string) => void) => ReactNode;
}

/**
 * Signing in — its own page, never a modal: Google, or the address and the password; one message
 * for a wrong pair, never which of the two; after five failures, the wait. After a session that ran
 * out, a banner says so, and the reader goes back where they were.
 */
export function SignIn({ service, onOpened, expired, returnTo, googleError, demo }: SignInProps) {
  const { t } = useTranslation("account");
  const { lang } = useSiteTranslation();
  const hrefIn = useHrefOf();
  const say = useErrorWords();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [failure, setFailure] = useState<Failure>();
  const { pending, waking, run } = useRequest();
  if (!service) return <Unavailable />;
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const r: Opened = await run(() => service.signIn(email, password));
    if (r.ok) onOpened(r.account);
    else setFailure(r);
  };
  return (
    <AuthPage service={service}>
      <Card className={a.authCard}>
        {expired && (
          <Banner kind="info" icon={IconClockPause}>
            {t("signIn.expired")}
          </Banner>
        )}
        <div>
          <h1 className={shared.h1Page}>{t("signIn.title")}</h1>
          <p className={shared.lead}>{t("signIn.lede")}</p>
        </div>
        {googleError && (
          <Banner kind="error" icon={IconAlertTriangle}>
            {googleError === "google" ? t("signIn.googleFailed") : t("signIn.googleUnavailable")}
          </Banner>
        )}
        <GoogleButton
          service={service}
          returnTo={hrefIn(returnTo ?? { screen: "profile" }, lang)}
          onOpened={onOpened}
        />
        <div className={a.authOr}>{t("or")}</div>
        {failure && (
          <Banner kind="error" icon={IconAlertTriangle}>
            {say(failure)}
          </Banner>
        )}
        <form className={a.authForm} onSubmit={submit} noValidate>
          <TextField
            id="signin-email"
            label={t("fields.email")}
            type="email"
            autoComplete="email"
            value={email}
            onChange={setEmail}
          />
          <div className={a.authField}>
            <PasswordField
              id="signin-password"
              label={t("fields.password")}
              value={password}
              onChange={setPassword}
              autoComplete="current-password"
              invalid={failure?.error === "credentials"}
            />
            <Link className={shared.smallLink} href={hrefIn({ screen: "forgot" }, lang)}>
              {t("signIn.forgot")}
            </Link>
          </div>
          <Button type="submit" full icon={<Icon icon={IconLogin2} />} disabled={pending}>
            {t("signIn.submit")}
          </Button>
          <span className={shared.hint} role="status">
            {waking ? t("signIn.waking") : ""}
          </span>
        </form>
        <p className={a.authFoot}>
          <Trans
            t={t}
            i18nKey="signIn.noAccount"
            components={[<Link key="up" href={hrefIn({ screen: "signup" }, lang)} />]}
          />
        </p>
        {demo?.((e, p) => {
          setEmail(e);
          setPassword(p);
        })}
      </Card>
    </AuthPage>
  );
}

export interface ForgotProps {
  service?: AccountService;
  /** The place of the check for robots, under the button that sends — absent, nothing is drawn */
  check?: ReactNode;
  /** What the mockup adds once the link is « sent » — it follows it in place */
  demo?: ReactNode;
}

/** « Mot de passe oublié » — the same answer whatever the address. */
export function Forgot({ service, check, demo }: ForgotProps) {
  const { t } = useTranslation("account");
  const { lang } = useSiteTranslation();
  const hrefIn = useHrefOf();
  const say = useErrorWords();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState<string>();
  const [error, setError] = useState<AuthError>();
  const { pending, run } = useRequest();
  if (!service) return <Unavailable />;
  const send = async (e?: FormEvent) => {
    e?.preventDefault();
    const invalid = checkEmail(email);
    if (invalid) {
      setError(invalid);
      return;
    }
    setError(undefined);
    const r = await run(() => service.forgot(email.trim(), lang));
    if (r.ok) setSent(email.trim());
    else setError(r.error);
  };
  if (sent)
    return (
      <AuthPage service={service}>
        <Card className={a.authCard} role="status">
          <Icon icon={IconMailOpened} size={32} />
          <h1 className={shared.h1Page}>{t("forgot.sentTitle")}</h1>
          <p>
            <Trans
              t={t}
              i18nKey="forgot.sent"
              values={{ email: sent }}
              components={[<b key="m" />]}
            />
          </p>
          <p className={shared.hint}>{t("forgot.resend")}</p>
          <div className={a.authSend}>
            <Button variant="secondary" onClick={() => send()} disabled={pending}>
              {t("forgot.resendButton")}
            </Button>
            <Sending check={check} error={error} />
          </div>
          {demo}
        </Card>
      </AuthPage>
    );
  return (
    <AuthPage service={service}>
      <Card className={a.authCard}>
        <h1 className={shared.h1Page}>{t("forgot.title")}</h1>
        <p className={shared.lead}>{t("forgot.text")}</p>
        <form className={a.authForm} onSubmit={send} noValidate>
          <TextField
            id="forgot-email"
            label={t("fields.email")}
            type="email"
            autoComplete="email"
            value={email}
            onChange={setEmail}
            error={error && !isRobotError(error) ? say({ error }) : undefined}
          />
          <div className={a.authSend}>
            <Button type="submit" full disabled={pending}>
              {t("forgot.submit")}
            </Button>
            <Sending check={check} error={isRobotError(error) ? error : undefined} />
          </div>
        </form>
        <Link className={shared.smallLink} href={hrefIn({ screen: "signin" }, lang)}>
          {t("forgot.back")}
        </Link>
      </Card>
    </AuthPage>
  );
}

export interface ResetProps extends AuthScreenProps {
  /** The link's code, read from the page's address — none: the link is no good */
  code?: string;
}

/** The new password's page, which the link leads to: it signs the reader in. */
export function Reset({ service, onOpened, code }: ResetProps) {
  const { t } = useTranslation("account");
  const { lang } = useSiteTranslation();
  const hrefIn = useHrefOf();
  const say = useErrorWords();
  const [password, setPassword] = useState("");
  const [failure, setFailure] = useState<Failure>();
  const { pending, run } = useRequest();
  const hint = usePasswordHint(password);
  if (!service) return <Unavailable />;
  if (!code || failure?.error === "link-expired")
    return (
      <AuthPage service={service}>
        <Card className={a.authCard}>
          <h1 className={shared.h1Page}>{t("reset.expiredTitle")}</h1>
          <p>{t("reset.expired")}</p>
          <Link className={shared.linkButton} href={hrefIn({ screen: "forgot" }, lang)}>
            {t("reset.again")}
          </Link>
        </Card>
      </AuthPage>
    );
  return (
    <AuthPage service={service}>
      <Card className={a.authCard}>
        <h1 className={shared.h1Page}>{t("reset.title")}</h1>
        <form
          className={a.authForm}
          noValidate
          onSubmit={async (e) => {
            e.preventDefault();
            const r = await run(() => service.reset(code, password));
            if (r.ok) onOpened(r.account);
            else setFailure(r);
          }}
        >
          <PasswordField
            id="reset-password"
            label={t("reset.label")}
            value={password}
            onChange={setPassword}
            autoComplete="new-password"
            invalid={!!failure}
            describedBy="reset-password-hint"
          />
          <span id="reset-password-hint" className={hint.ok && !failure ? a.authOk : shared.hint}>
            {hint.ok && !failure && <Icon icon={IconCheck} size={16} />}
            {failure ? say(failure) : hint.text}
          </span>
          <Button type="submit" full disabled={pending}>
            {t("reset.submit")}
          </Button>
        </form>
      </Card>
    </AuthPage>
  );
}

export interface SignUpProps {
  service?: AccountService;
  /** A sign-up with Google opens a session at once */
  onOpened: (account: Account) => void;
  /** The place of the check for robots, under the button that sends — absent, nothing is drawn */
  check?: ReactNode;
  /** The privacy page's address — the sentence under the form links it */
  privacyHref?: string;
  /** What the mockup adds once the link is « sent » — it follows it in place */
  demo?: ReactNode;
}

/**
 * Creating a journal — the same answer whatever the address: a confirmation link is waiting in the
 * reader's box, and the journal opens once it is followed, with what the device kept. Errors sit
 * under their field, tied to it; the focus goes to the first field in error.
 */
export function SignUp({ service, onOpened, check, privacyHref, demo }: SignUpProps) {
  const { t } = useTranslation("account");
  const { lang } = useSiteTranslation();
  const hrefIn = useHrefOf();
  const say = useErrorWords();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<AuthError>();
  const [sent, setSent] = useState<string>();
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const hint = usePasswordHint(password);
  const { pending, run } = useRequest();
  // The first field in error takes the focus.
  useEffect(() => {
    if (!error || isRobotError(error)) return;
    const field =
      error === "name-missing"
        ? nameRef
        : error === "password-short" || error === "password-common"
          ? passwordRef
          : emailRef;
    field.current?.focus();
  }, [error]);
  if (!service) return <Unavailable />;
  const fieldError = (forThese: AuthError[]) =>
    error && forThese.includes(error) ? say({ error }) : undefined;
  if (sent)
    return (
      <AuthPage service={service}>
        <Card className={a.authCard} role="status">
          <Icon icon={IconMailOpened} size={32} />
          <h1 className={shared.h1Page}>{t("signUp.sentTitle")}</h1>
          <p>
            <Trans
              t={t}
              i18nKey="signUp.sent"
              values={{ email: sent }}
              components={[<b key="m" translate="no" />]}
            />
          </p>
          <p className={shared.hint}>{t("signUp.resend")}</p>
          <div className={a.authSend}>
            <Button
              variant="secondary"
              disabled={pending}
              onClick={async () => {
                setError(undefined);
                const r = await run(() => service.resendConfirmation(sent, lang));
                if (!r.ok) setError(r.error);
              }}
            >
              {t("signUp.resendButton")}
            </Button>
            <Sending check={check} error={error} />
          </div>
          {demo}
        </Card>
      </AuthPage>
    );
  return (
    <AuthPage service={service}>
      <Card className={a.authCard}>
        <div>
          <h1 className={shared.h1Page}>{t("signUp.title")}</h1>
          <p className={shared.lead}>{t("signUp.lede")}</p>
        </div>
        <GoogleButton
          service={service}
          returnTo={hrefIn({ screen: "profile" }, lang)}
          onOpened={onOpened}
        />
        <div className={a.authOr}>{t("or")}</div>
        <form
          className={a.authForm}
          noValidate
          onSubmit={async (e) => {
            e.preventDefault();
            setError(undefined);
            const r = await run(() => service.signUp({ name, email, password }, lang));
            if (r.ok) setSent(email.trim());
            else setError(r.error);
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
            error={fieldError(["email-invalid", "unavailable"])}
            inputRef={emailRef}
          />
          <div className={a.authField}>
            <PasswordField
              id="signup-password"
              label={t("fields.password")}
              value={password}
              onChange={setPassword}
              autoComplete="new-password"
              invalid={error === "password-short" || error === "password-common"}
              describedBy="signup-password-hint"
              inputRef={passwordRef}
            />
            <span
              id="signup-password-hint"
              className={
                error === "password-common"
                  ? a.authError
                  : hint.ok
                    ? a.authOk
                    : error === "password-short"
                      ? a.authError
                      : shared.hint
              }
            >
              {hint.ok && error !== "password-common" && <Icon icon={IconCheck} size={16} />}
              {error === "password-common" ? say({ error }) : hint.text}
            </span>
          </div>
          <div className={a.authSend}>
            <Button type="submit" full disabled={pending}>
              {t("signUp.submit")}
            </Button>
            <Sending check={check} error={isRobotError(error) ? error : undefined} />
          </div>
        </form>
        <p className={shared.hint}>
          {privacyHref ? (
            <Trans
              t={t}
              i18nKey="signUp.privacy"
              components={[<Link key="p" href={privacyHref} />]}
            />
          ) : (
            t("signUp.privacyPlain")
          )}
        </p>
        <p className={a.authFoot}>
          <Trans
            t={t}
            i18nKey="signUp.haveAccount"
            components={[<Link key="in" href={hrefIn({ screen: "signin" }, lang)} />]}
          />
        </p>
      </Card>
    </AuthPage>
  );
}

export interface ConfirmProps extends AuthScreenProps {
  /** The link's code, read from the page's address — none: the link is no good */
  code?: string;
  /** The place of the check for robots, under the button that sends — absent, nothing is drawn */
  check?: ReactNode;
}

/**
 * The address's confirmation, which the email's link opens: its code goes to the service, which
 * confirms the address and signs the reader in. A link already used or past its 24 hours offers a
 * new one.
 */
export function Confirm({ service, onOpened, code, check }: ConfirmProps) {
  const { t } = useTranslation("account");
  const { lang } = useSiteTranslation();
  const say = useErrorWords();
  const [failure, setFailure] = useState<Failure | undefined>(
    code ? undefined : { error: "link-expired" },
  );
  const [email, setEmail] = useState("");
  const [error, setError] = useState<AuthError>();
  const [resent, setResent] = useState<string>();
  const { pending, run } = useRequest();
  // The code is sent once: a page drawn twice (React's development mode) asks no second time.
  const asked = useRef(false);
  useEffect(() => {
    if (!service || !code || asked.current) return;
    asked.current = true;
    run(() => service.confirm(code)).then((r) => (r.ok ? onOpened(r.account) : setFailure(r)));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the code is read once, as the page opens
  }, [service, code]);
  if (!service) return <Unavailable />;
  if (!failure)
    return (
      <AuthPage service={service}>
        <Card className={a.authCard} role="status">
          <h1 className={shared.h1Page}>{t("confirm.working")}</h1>
        </Card>
      </AuthPage>
    );
  return (
    <AuthPage service={service}>
      <Card className={a.authCard}>
        <h1 className={shared.h1Page}>{t("confirm.expiredTitle")}</h1>
        <p>{failure.error === "link-expired" ? t("confirm.expired") : say(failure)}</p>
        {resent ? (
          <p role="status">
            <Trans
              t={t}
              i18nKey="confirm.resent"
              values={{ email: resent }}
              components={[<b key="m" translate="no" />]}
            />
          </p>
        ) : (
          <form
            className={a.authForm}
            noValidate
            onSubmit={async (e) => {
              e.preventDefault();
              const invalid = checkEmail(email);
              if (invalid) {
                setError(invalid);
                return;
              }
              setError(undefined);
              const r = await run(() => service.resendConfirmation(email.trim(), lang));
              if (r.ok) setResent(email.trim());
              else setError(r.error);
            }}
          >
            <TextField
              id="confirm-email"
              label={t("fields.email")}
              type="email"
              autoComplete="email"
              value={email}
              onChange={setEmail}
              error={error && !isRobotError(error) ? say({ error }) : undefined}
            />
            <div className={a.authSend}>
              <Button type="submit" variant="secondary" full disabled={pending}>
                {t("confirm.submit")}
              </Button>
              <Sending check={check} error={isRobotError(error) ? error : undefined} />
            </div>
          </form>
        )}
      </Card>
    </AuthPage>
  );
}

/* ===== « Ton compte » ====================================================== */

/** A passport photo is kept small: 256 px on its long side, under 100 KB. */
const PHOTO_HEIGHT = 256;
const PHOTO_BYTES = 100_000;

/** A photo chosen from the device, cut to a passport photo's 35 × 45 and made small. */
function passportPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const h = PHOTO_HEIGHT;
        const w = Math.round((h * 35) / 45);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d")!;
        // Cover: the photo fills the frame, centered.
        const scale = Math.max(w / img.width, h / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
        // A data URL's base64 is a third longer than its bytes: the quality goes down until it fits.
        for (let q = 0.85; q > 0.3; q -= 0.1) {
          const url = canvas.toDataURL("image/jpeg", q);
          if ((url.length * 3) / 4 < PHOTO_BYTES) return resolve(url);
        }
        reject(new Error("The photo stays too heavy"));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export interface AccountPageProps {
  /** The account's service — none where there is no account to open */
  service?: AccountService;
  /** The account signed in — none: the page offers to open one */
  account?: Account;
  /** The journal — the deletion's dialog counts what goes */
  journal: JournalData;
  /** How many labels the journal has earned */
  earned: number;
  /** Google wasn't linked, the session opened too long ago: the reader signs in again first */
  linkRefused?: boolean;
  /** The account as it now is — a name, a photo, an address, a password changed */
  onChange: (account: Account) => void;
  /** The account is gone — with a copy of the journal kept on the device, or nothing */
  onDeleted: (keepCopy: boolean) => void;
}

/**
 * « Ton compte » — who keeps the journal (name, passport photo, the day it began), how it opens
 * (address, password, Google — never down to no way in), its data to take away, and its deletion
 * behind a dialog where the reader types the word. No vermilion button here either.
 */
export function AccountPage({
  service,
  account,
  journal,
  earned,
  linkRefused,
  onChange,
  onDeleted,
}: AccountPageProps) {
  const { t } = useTranslation("account");
  const { t: ts, lang } = useSiteTranslation();
  const signUpWords = ts("journalMenu.signUp");
  const signInWords = ts("journalMenu.signIn");
  const hrefIn = useHrefOf();
  const [exportFailed, setExportFailed] = useState(false);
  if (!account || !service)
    return (
      <main id="contenu" className={shared.container}>
        <header className={j.prefsHead}>
          <h1 className={shared.h1Page}>{t("page.title")}</h1>
        </header>
        <JournalTabs current="account" />
        <Card className={a.accountPitch}>
          <p>{service ? t("page.signedOut") : t("signIn.unavailable")}</p>
          {service && (
            <div className={shared.accountBannerActions}>
              <Link className={shared.linkButton} href={hrefIn({ screen: "signup" }, lang)}>
                {signUpWords}
              </Link>
              <Link className={shared.linkButtonGhost} href={hrefIn({ screen: "signin" }, lang)}>
                {signInWords}
              </Link>
            </div>
          )}
        </Card>
      </main>
    );
  return (
    <main id="contenu" className={shared.container}>
      <header className={j.prefsHead}>
        <h1 className={shared.h1Page}>{t("page.title")}</h1>
      </header>
      <JournalTabs current="account" />
      <Who account={account} service={service} onChange={onChange} />
      <Connect account={account} service={service} linkRefused={linkRefused} onChange={onChange} />
      <PrefsSection id="data" title={t("page.data.title")} why={t("page.data.why")}>
        <div className={a.accountLine}>
          <Icon icon={IconDownload} size={20} />
          <div className={a.accountLineText}>
            <b>{t("page.data.export")}</b>
            <span className={shared.hint}>{t("page.data.exportHint")}</span>
          </div>
          <Button
            variant="secondary"
            onClick={() => {
              setExportFailed(false);
              exportJournal(service, account).catch(() => setExportFailed(true));
            }}
          >
            {t("page.data.download")}
          </Button>
        </div>
        {exportFailed && (
          <p className={a.authError} role="alert">
            {t("errors.unavailable")}
          </p>
        )}
      </PrefsSection>
      <Delete
        account={account}
        service={service}
        journal={journal}
        earned={earned}
        onDeleted={onDeleted}
      />
    </main>
  );
}

/** Everything the account keeps, in one JSON file. */
async function exportJournal(service: AccountService, account: Account) {
  const data = JSON.stringify(await service.exportJournal(), null, 2);
  const url = URL.createObjectURL(new Blob([data], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `atlas-gourmand-${account.since}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Who({
  account,
  service,
  onChange,
}: {
  account: Account;
  service: AccountService;
  onChange: (account: Account) => void;
}) {
  const { t } = useTranslation("account");
  const { locale } = useUiTranslation();
  const [name, setName] = useState(account.name);
  const file = useRef<HTMLInputElement>(null);
  const save = async (change: { name?: string; photo?: string | null }) => {
    const r = await service.update(change);
    if (r.ok) onChange(r.account);
  };
  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    try {
      await save({ photo: await passportPhoto(f) });
    } catch {
      // Not a picture the browser can read, or one that stays too heavy: the photo stays as it was.
    }
  };
  return (
    <PrefsSection id="who" title={t("page.who.title")} why={t("page.who.why")}>
      <div className={a.accountWho}>
        <div className={a.accountPhotoCol}>
          <div className={j.passportPhoto}>
            {account.photo ? (
              <img src={account.photo} alt={t("page.who.photo", { name: account.name })} />
            ) : (
              <span className={j.passportPhotoPh} aria-hidden="true">
                {t("page.who.photo", { name: account.name })}
              </span>
            )}
            <span className={j.staple} aria-hidden="true" />
          </div>
          <div className={a.accountPhotoActions}>
            <input
              ref={file}
              type="file"
              accept="image/*"
              className={shared.srOnly}
              tabIndex={-1}
              aria-hidden="true"
              onChange={pick}
            />
            <Button variant="secondary" size="sm" onClick={() => file.current?.click()}>
              {account.photo ? t("page.who.photoChange") : t("page.who.photoAdd")}
            </Button>
            {account.photo && (
              <Button variant="ghost" size="sm" onClick={() => save({ photo: null })}>
                {t("page.who.photoRemove")}
              </Button>
            )}
          </div>
        </div>
        <div className={a.accountWhoFields}>
          <div className={a.authField}>
            <label htmlFor="account-name" className={a.authLabel}>
              {t("fields.name")}
            </label>
            <input
              id="account-name"
              className={a.authInput}
              value={name}
              autoComplete="nickname"
              onChange={(e) => setName(e.target.value)}
              onBlur={() =>
                name.trim() && name.trim() !== account.name && save({ name: name.trim() })
              }
            />
          </div>
          <p className={shared.hint}>
            <Trans
              t={t}
              i18nKey="page.who.since"
              values={{ date: formatStampDate(account.since, locale) }}
              components={[<span key="d" className={a.handInline} />]}
            />
          </p>
        </div>
      </div>
    </PrefsSection>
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
    <div className={a.accountLineWrap}>
      <div className={a.accountLine}>
        {icon}
        <div className={a.accountLineText}>
          <span>
            <b>{title}</b> {badge && <span className={a.accountBadge}>{badge}</span>}
          </span>
          {sub && <span className={shared.hint}>{sub}</span>}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

function Connect({
  account,
  service,
  linkRefused,
  onChange,
}: {
  account: Account;
  service: AccountService;
  linkRefused?: boolean;
  onChange: (account: Account) => void;
}) {
  const { t } = useTranslation("account");
  const { lang } = useSiteTranslation();
  const { locale } = useUiTranslation();
  const hrefIn = useHrefOf();
  const say = useErrorWords();
  const [editing, setEditing] = useState<"email" | "password">();
  const [value, setValue] = useState("");
  const [current, setCurrent] = useState("");
  const [failure, setFailure] = useState<Failure>();
  const [googleError, setGoogleError] = useState<Failure>();
  const { pending, run } = useRequest();
  const open = (what: "email" | "password") => {
    setEditing(what);
    setValue("");
    setCurrent("");
    setFailure(undefined);
  };
  const submit = async () => {
    const r = await run(() =>
      editing === "email"
        ? service.changeEmail(value, account.hasPassword ? current : undefined, lang)
        : service.changePassword(account.hasPassword ? current : undefined, value),
    );
    if (!r.ok) {
      setFailure(r);
      return;
    }
    onChange(r.account);
    setEditing(undefined);
  };
  const editor = (what: "email" | "password") =>
    editing === what && (
      <form
        className={a.accountEditor}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        {account.hasPassword && (
          <PasswordField
            id="account-current-password"
            label={t("page.connect.currentPassword")}
            value={current}
            onChange={setCurrent}
            autoComplete="current-password"
            invalid={failure?.error === "password-wrong"}
          />
        )}
        {failure?.error === "reauthenticate" && <Reauthenticate service={service} />}
        <div className={a.authField}>
          <label htmlFor={`account-${what}`} className={a.authLabel}>
            {what === "email" ? t("page.connect.newEmail") : t("page.connect.newPassword")}
          </label>
          <input
            id={`account-${what}`}
            className={a.authInput}
            type={what === "email" ? "email" : "password"}
            autoComplete={what === "email" ? "email" : "new-password"}
            value={value}
            aria-invalid={failure ? true : undefined}
            aria-describedby={failure ? `account-${what}-error` : undefined}
            onChange={(e) => setValue(e.target.value)}
          />
          {failure && (
            <span className={a.authError} id={`account-${what}-error`}>
              {say(failure)}
            </span>
          )}
        </div>
        <div className={a.accountEditorActions}>
          <Button type="submit" variant="secondary" size="sm" disabled={pending}>
            {t("page.connect.save")}
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(undefined)}>
            {t("page.connect.cancel")}
          </Button>
        </div>
      </form>
    );
  const emailEditor = editor("email");
  const passwordEditor = editor("password");
  const here = hrefIn({ screen: "account" }, lang);
  const google = service.google(here, true);
  const signInAgain = linkRefused || googleError?.error === "reauthenticate";
  const linkIcon = <Icon icon={IconLink} />;
  return (
    <PrefsSection id="connect" title={t("page.connect.title")} why={t("page.connect.why")}>
      <Line
        icon={<Icon icon={IconMail} size={20} />}
        title={<span translate="no">{account.email}</span>}
        badge={t("page.connect.verified")}
        sub={
          account.pendingEmail ? (
            <Trans
              t={t}
              i18nKey="page.connect.pendingEmail"
              values={{ email: account.pendingEmail }}
              components={[<b key="e" translate="no" />]}
            />
          ) : (
            t("page.connect.emailNote")
          )
        }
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
          account.hasPassword && account.passwordChanged
            ? t("page.connect.passwordChanged", {
                date: formatStampDate(account.passwordChanged, locale),
              })
            : t("page.connect.passwordNone")
        }
        action={
          editing !== "password" && (
            <Button variant="secondary" onClick={() => open("password")}>
              {account.hasPassword ? t("page.connect.change") : t("page.connect.choose")}
            </Button>
          )
        }
      >
        {passwordEditor}
      </Line>
      <Line
        icon={<Icon icon={IconBrandGoogle} size={20} />}
        title={t("providers.google")}
        badge={account.google ? t("page.connect.linked") : undefined}
        sub={account.google ?? t("page.connect.unlinked")}
        action={
          account.google ? (
            <Button
              variant="ghost"
              onClick={async () => {
                const r = await service.unlinkGoogle();
                setGoogleError(r.ok ? undefined : r);
                if (r.ok) onChange(r.account);
              }}
            >
              {t("page.connect.unlink")}
            </Button>
          ) : "href" in google ? (
            <ButtonLink variant="secondary" icon={linkIcon} href={google.href}>
              {t("page.connect.link")}
            </ButtonLink>
          ) : (
            <Button
              variant="secondary"
              icon={linkIcon}
              onClick={async () => {
                const r = await google.run();
                setGoogleError(r.ok ? undefined : r);
                if (r.ok) onChange(r.account);
              }}
            >
              {t("page.connect.link")}
            </Button>
          )
        }
      >
        {signInAgain ? (
          <div className={a.accountEditor}>
            <p className={a.authError} role="alert">
              {t("page.connect.linkRefused")}
            </p>
            <div className={a.accountEditorActions}>
              <ButtonLink
                variant="secondary"
                size="sm"
                href={`${hrefIn({ screen: "signin" }, lang)}?return=${encodeURIComponent(here)}`}
              >
                {t("page.connect.signInAgain")}
              </ButtonLink>
            </div>
          </div>
        ) : (
          googleError && (
            <p className={a.authError} role="alert">
              {say(googleError)}
            </p>
          )
        )}
      </Line>
      <p className={shared.hint}>{t("page.connect.note")}</p>
    </PrefsSection>
  );
}

/**
 * Signing in again with Google, asked by a change of address, a password chosen or a deletion on an
 * account without a password whose session opened too long ago: back on « Ton compte » afterwards.
 */
function Reauthenticate({ service }: { service: AccountService }) {
  const { t } = useTranslation("account");
  const { lang } = useSiteTranslation();
  const hrefIn = useHrefOf();
  const way = service.google(hrefIn({ screen: "account" }, lang));
  const icon = <Icon icon={IconBrandGoogle} />;
  return "href" in way ? (
    <ButtonLink variant="secondary" size="sm" icon={icon} href={way.href}>
      {t("page.connect.reauthenticate")}
    </ButtonLink>
  ) : (
    <Button variant="secondary" size="sm" icon={icon} onClick={() => void way.run()}>
      {t("page.connect.reauthenticate")}
    </Button>
  );
}

/** Deleting the account: a modal dialog, the word typed, a copy kept on the device or not. */
function Delete({
  account,
  service,
  journal,
  earned,
  onDeleted,
}: {
  account: Account;
  service: AccountService;
  journal: JournalData;
  earned: number;
  onDeleted: (keepCopy: boolean) => void;
}) {
  const { t } = useTranslation("account");
  const { grammar } = useUiTranslation();
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [keep, setKeep] = useState(true);
  const [typed, setTyped] = useState("");
  const [current, setCurrent] = useState("");
  const [failure, setFailure] = useState<Failure>();
  const say = useErrorWords();
  const { pending, run } = useRequest();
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
  const what = grammar.list(parts);
  return (
    <PrefsSection id="delete" title={t("page.delete.title")} why={t("page.delete.why")}>
      <button
        ref={opener}
        type="button"
        className={a.dangerButton}
        onClick={() => {
          setTyped("");
          setCurrent("");
          setFailure(undefined);
          setOpen(true);
        }}
      >
        <Icon icon={IconTrash} size={18} />
        {t("page.delete.button")}
      </button>
      <dialog
        ref={dialog}
        className={a.accountDialog}
        aria-labelledby="delete-title"
        onClose={() => {
          setOpen(false);
          opener.current?.focus();
        }}
      >
        <button
          type="button"
          className={a.accountDialogClose}
          aria-label={t("page.delete.close")}
          onClick={() => setOpen(false)}
        >
          <Icon icon={IconX} size={20} />
        </button>
        <h2 id="delete-title" className={j.prefsTitle} tabIndex={-1}>
          {t("page.delete.dialogTitle", { name: account.name })}
        </h2>
        <p>
          {parts.length > 0
            ? t("page.delete.dialogText", {
                what: what.charAt(0).toLocaleUpperCase() + what.slice(1),
              })
            : t("page.delete.dialogEmpty")}
        </p>
        <fieldset className={j.prefsSet}>
          <legend className={j.prefsLegend}>{t("page.delete.here")}</legend>
          <div className={j.prefsRadios}>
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
        <div className={a.authField}>
          <label htmlFor="delete-confirm" className={a.authLabel}>
            {t("page.delete.confirmLabel", { word })}
          </label>
          <input
            id="delete-confirm"
            className={a.authInput}
            value={typed}
            autoComplete="off"
            onChange={(e) => setTyped(e.target.value)}
          />
        </div>
        {account.hasPassword && (
          <PasswordField
            id="delete-current-password"
            label={t("page.connect.currentPassword")}
            value={current}
            onChange={setCurrent}
            autoComplete="current-password"
            invalid={failure?.error === "password-wrong"}
          />
        )}
        {failure && (
          <p className={a.authError} role="alert">
            {say(failure)}
          </p>
        )}
        {failure?.error === "reauthenticate" && <Reauthenticate service={service} />}
        <div className={a.accountEditorActions}>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            {t("page.delete.cancel")}
          </Button>
          <button
            type="button"
            className={a.dangerButton}
            disabled={pending || typed.trim().toLocaleLowerCase() !== word.toLocaleLowerCase()}
            onClick={async () => {
              const r = await run(() => service.remove(account.hasPassword ? current : undefined));
              if (!r.ok) {
                setFailure(r);
                return;
              }
              setOpen(false);
              onDeleted(keep);
            }}
          >
            {t("page.delete.confirm")}
          </button>
        </div>
      </dialog>
    </PrefsSection>
  );
}
