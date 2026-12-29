import type { Lang } from "./paths";
import type { JournalData, JournalOp, MergeReport } from "./journal";

/*
 * The account: what keeps the journal everywhere, behind one interface the screens call — never
 * `fetch`. The site implements it over the API (ADR 0019, `apps/site/app/api.ts`); the mockup keeps
 * a fake service behind it (`FakeAuth`), answering as the API does. An answer never says whether an
 * address has an account: one message for a wrong address or password, the same answer to a
 * sign-up and to a forgotten password whatever the address.
 */

/** A password must be at least this long — a sentence works well. The API checks it too. */
export const PASSWORD_MIN = 10;

/** The account as the reader sees it — never the password, only whether there is one. */
export interface Account {
  id: string;
  /** The address in force: a sign-in uses it */
  email: string;
  /** A new address waiting for its confirmation — the one above stays in force until then */
  pendingEmail?: string;
  /** First name or nickname — what the journal calls the reader; nobody else sees it */
  name: string;
  /** The passport photo, as a data URL — the header shows it in a round */
  photo?: string;
  /** The day the account was opened (ISO) */
  since: string;
  /** The Google address linked to the account, if any */
  google?: string;
  /** A password was chosen — an account opened through Google has none until the reader chooses one */
  hasPassword: boolean;
  /** The day the password last changed (ISO) */
  passwordChanged?: string;
}

export type AuthError =
  /** An address and a password that don't go together — never which of the two */
  | "credentials"
  /** Too many failures: the account waits (`retryAfter`, in minutes) */
  | "locked"
  /** The right password, on an address never confirmed: the link is sent again */
  | "unconfirmed"
  | "email-invalid"
  | "name-missing"
  | "password-short"
  /** One of the most common passwords */
  | "password-common"
  /** The current password, asked to change it, doesn't match */
  | "password-wrong"
  /** A link already used, or past its time */
  | "link-expired"
  /** The last way into the account can't be removed */
  | "last-method"
  /**
   * An account without a password, its session opened too long ago, asks to change its address or
   * to be deleted: the reader signs in again (with Google) first
   */
  | "reauthenticate"
  /** What sent the form didn't pass the check for robots (ADR 0022) */
  | "robot"
  /** The check for robots couldn't run on the page: blocked, or its browser unknown to it */
  | "robot-unavailable"
  /** The service didn't answer: offline, or the API still waking after two minutes */
  | "unavailable";

/** A failure, and how long to wait when the account is locked. */
export interface AuthFailure {
  ok: false;
  error: AuthError;
  /** Minutes to wait before trying again (`locked`) */
  retryAfter?: number;
}

/** An answer that opens a session (a sign-in, a confirmation, a reset), or why not. */
export type Opened = { ok: true; account: Account } | AuthFailure;

/** An answer about the account signed in: the account as it now is, or why not. */
export type Changed = { ok: true; account: Account } | AuthFailure;

/** An answer that only says it was done (a sign-up, a link sent), or why not. */
export type Done = { ok: true } | AuthFailure;

/** What a sign-up asks. */
export interface SignUpFields {
  name: string;
  email: string;
  password: string;
}

/**
 * Signing in with Google: a link to follow (the API's `/auth/google`, which comes back to the page
 * named), or — in the mockup, where nothing leaves the browser — a sign-in run in place.
 */
export type GoogleWay = { href: string } | { run: () => Promise<Opened> };

/** Everything an account does, as the screens ask for it. */
export interface AccountService {
  /**
   * The reader starts on a sign-in page: a service that sleeps when nobody calls it (ADR 0020)
   * wakes while they type. Answers nothing, never fails, and may be called at every focus.
   */
  wake?(): void;
  /** The account signed in, or why there is none: never signed in, or a session that ran out. */
  current(): Promise<{ account?: Account; expired: boolean }>;
  signIn(email: string, password: string): Promise<Opened>;
  /**
   * Opens a journal: always the same answer, whether the address is new or not — a new address
   * receives its confirmation link, a taken one a message saying someone tried. No session opens
   * before the address is confirmed.
   */
  signUp(fields: SignUpFields, lang: Lang): Promise<Done>;
  /** The confirmation link's code: confirms the address — a sign-up's, or a new one — and signs in. */
  confirm(code: string): Promise<Opened>;
  /** Sends the confirmation link again — the same answer whatever the address. */
  resendConfirmation(email: string, lang: Lang): Promise<Done>;
  /** Sends the new password's link — « Si un carnet existe à cette adresse, le lien y est ». */
  forgot(email: string, lang: Lang): Promise<Done>;
  /** The new password's link followed: sets it, signs in, ends every other session. */
  reset(code: string, password: string): Promise<Opened>;
  /**
   * How « Continuer avec Google » signs in, coming back to `returnTo` (a path of the site); `link`,
   * from « Ton compte », links Google to the account signed in instead — its session opened less than
   * ten minutes ago, or « reauthenticate ».
   */
  google(returnTo: string, link?: boolean): GoogleWay;
  signOut(): Promise<void>;
  /** The name, or the passport photo (a data URL; `null` removes it). */
  update(change: { name?: string; photo?: string | null }): Promise<Changed>;
  /**
   * A new address: confirmed by a link sent to it, the old one told; it stays pending until then.
   * The current password is asked when there is one (« password-wrong » counts toward the lockout);
   * an account without one, its session opened more than ten minutes ago, is asked to sign in again
   * (« reauthenticate »).
   */
  changeEmail(email: string, current: string | undefined, lang: Lang): Promise<Changed>;
  /** The current password asked when there is one; changing it ends the other sessions. */
  changePassword(current: string | undefined, next: string): Promise<Changed>;
  /** Never down to no way in: « last-method ». */
  unlinkGoogle(): Promise<Changed>;
  /** Everything the account keeps, as one JSON document; rejects when the service can't give it. */
  exportJournal(): Promise<unknown>;
  /** Deletes the account, now and for good, and closes its session — asked as `changeEmail` is. */
  remove(current: string | undefined): Promise<Done>;
  /** The account's journal, whole. */
  journal(): Promise<JournalData>;
  /**
   * The device's journal merged into the account's, once, when a session opens: `mergeId` makes a
   * retry harmless. Answers the journal and what came.
   */
  merge(
    device: JournalData,
    mergeId: string,
  ): Promise<{ journal: JournalData; report: MergeReport }>;
  /** One write, applied by the service; `opId` makes a retry harmless. Answers the journal. */
  write(op: JournalOp, opId: string): Promise<JournalData>;
}

/** What an address says of itself before the service is even asked. */
export function checkEmail(email: string): AuthError | undefined {
  return looksLikeEmail(email.trim()) ? undefined : "email-invalid";
}

/**
 * Something, an « @ », a domain with a dot inside it, and no space anywhere — read in one pass, so
 * no address however long can make it slow (a regular expression with two `+` around the dot can).
 */
function looksLikeEmail(email: string): boolean {
  if (/\s/.test(email)) return false;
  const at = email.indexOf("@");
  if (at < 1 || at !== email.lastIndexOf("@")) return false;
  const domain = email.slice(at + 1);
  const dot = domain.lastIndexOf(".");
  return dot > 0 && dot < domain.length - 1;
}

/** What a password says of itself before the service is even asked. */
export function checkPassword(password: string): AuthError | undefined {
  return password.length >= PASSWORD_MIN ? undefined : "password-short";
}

/** A random id — an operation's or a merge's — from the browser's crypto when there is one. */
export function newOperationId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
  }
}
