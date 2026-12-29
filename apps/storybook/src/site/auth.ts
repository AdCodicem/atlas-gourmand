import {
  applyJournalOp,
  checkEmail,
  checkPassword,
  emptyJournal,
  mergeJournals,
  newOperationId,
  reviveJournal,
  type Account,
  type AccountService,
  type AuthError,
  type AuthFailure,
  type Changed,
  type Done,
  type GoogleWay,
  type JournalData,
  type JournalOp,
  type MergeReport,
  type Opened,
  type SignUpFields,
} from "@atlas-gourmand/site";

/*
 * The mockup's account service — fake, and said to be: accounts and the session live in memory and
 * in `localStorage`, nothing leaves the browser, and the links a real service would mail are kept
 * for the mockup to show. It answers as the site's API does (`AccountService`, ADR 0019): one
 * message for a wrong address or password, the same answer to a sign-up whatever the address, no
 * session before the address is confirmed, the lockout after five failures, a link that serves once.
 */

/** An account as the fake service keeps it — what a real one keeps on its servers. */
export interface StoredAccount {
  id: string;
  email: string;
  /** A new address waiting for its link — the one above stays in force until then */
  pendingEmail?: string;
  /** Absent when the account was opened through Google alone */
  password?: string;
  name: string;
  photo?: string;
  /** The day the account was opened (ISO) */
  since: string;
  /** The Google address linked */
  google?: string;
  /** The address was confirmed through the link sent to it */
  confirmed: boolean;
  passwordChanged?: string;
  journal: JournalData;
  /** Sign-in failures in a row, and until when the account waits */
  failures?: number;
  lockedUntil?: string;
  /** The merges and the writes already applied — a repeat is answered as the first */
  applied?: string[];
}

export interface Session {
  accountId: string;
  /** When it opened (ISO date-time): an account without a password re-authenticates past ten minutes */
  opened?: string;
  /** When it ends (ISO date-time): past it, the reader signs in again and comes back where they were */
  expires: string;
}

/** A link a real service would mail: a sign-up's or a new address's confirmation, a new password. */
export interface MailedLink {
  kind: "confirm" | "email" | "reset";
  token: string;
  accountId: string;
  expires: string;
  used?: boolean;
}

/**
 * What the browser keeps for the site: the journal of this device (no account needed), and — the
 * fake part — the accounts, the session and the links a real service would keep and mail.
 */
export interface AuthState {
  /** The journal kept on this device, without an account */
  device?: JournalData;
  accounts: StoredAccount[];
  session?: Session;
  links?: MailedLink[];
}

/** Where the service keeps its state — `localStorage` in the mockup, memory in stories and tests. */
export interface AuthStore {
  read(): AuthState;
  write(state: AuthState): void;
}

/** A session lasts thirty days. */
const SESSION_DAYS = 30;
/** A confirmation link serves once, for 24 hours; a reset link, for an hour. */
const LINK_MINUTES = { confirm: 24 * 60, email: 24 * 60, reset: 60 } as const;
/** How long a session without a password may change the address or delete the account. */
const REAUTH_MINUTES = 10;
/** Five failures in a row, and the account waits fifteen minutes. */
const LOCKOUT = { failures: 5, minutes: 15 } as const;
/** An account never confirmed goes after seven days. */
const UNCONFIRMED_DAYS = 7;
/** A few of the most common passwords, which the API refuses too. */
const COMMON = new Set(["motdepasse", "motdepasse1", "password123", "1234567890", "azertyuiop"]);

const STATE_KEY = "atlas-gourmand:auth";

/**
 * A state an earlier mockup wrote (`verified`, `providers`, `reset`), read in today's shape — what
 * a reload of an old tab finds.
 */
function revive(raw: AuthState): AuthState {
  return {
    ...raw,
    accounts: (raw.accounts ?? []).map((a) => {
      const old = a as StoredAccount & { verified?: boolean; providers?: { google?: string } };
      const { verified, providers, ...rest } = old;
      return {
        ...rest,
        confirmed: rest.confirmed ?? verified ?? false,
        ...(providers?.google && !rest.google && { google: providers.google }),
      };
    }),
    links: raw.links ?? [],
  };
}

/** The service's state in `localStorage` — what a reload finds. */
export function localAuthStore(seed: () => AuthState): AuthStore {
  return {
    read() {
      try {
        const raw = localStorage.getItem(STATE_KEY);
        if (raw) return revive(JSON.parse(raw) as AuthState);
      } catch {
        // Private browsing: the accounts live as long as the page.
      }
      return seed();
    },
    write(state) {
      try {
        localStorage.setItem(STATE_KEY, JSON.stringify(state));
      } catch {
        // Private browsing, storage full: it lives as long as the page.
      }
    },
  };
}

/** The service's state in memory — a story or a test starts from what it hands in. */
export function memoryAuthStore(initial: AuthState): AuthStore {
  let state = revive(initial);
  return {
    read: () => state,
    write: (next) => {
      state = next;
    },
  };
}

const sameEmail = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
const isoDay = (d: Date) => d.toISOString().slice(0, 10);
const failed = (error: AuthError, retryAfter?: number): AuthFailure => ({
  ok: false,
  error,
  ...(retryAfter && { retryAfter }),
});

/** An account as the reader sees it: never the password, only whether there is one. */
export function accountView(a: StoredAccount): Account {
  return {
    id: a.id,
    email: a.email,
    ...(a.pendingEmail && { pendingEmail: a.pendingEmail }),
    name: a.name,
    ...(a.photo && { photo: a.photo }),
    since: a.since,
    ...(a.google && { google: a.google }),
    hasPassword: !!a.password,
    ...(a.passwordChanged && { passwordChanged: a.passwordChanged }),
  };
}

export interface FakeAuthOptions {
  /** The clock — a test sets it */
  now?: () => Date;
  /** The labels a journal has earned, which a merge's report counts */
  labelsOf?: (journal: JournalData) => string[];
  /** What a simulated Google answers: the address it knows and the name it gives */
  google?: { email: string; name: string };
}

export class FakeAuth implements AccountService {
  private now: () => Date;
  constructor(
    private store: AuthStore,
    private options: FakeAuthOptions = {},
  ) {
    this.now = options.now ?? (() => new Date());
  }

  private get state(): AuthState {
    const state = this.store.read();
    // An account never confirmed goes after seven days.
    const limit = isoDay(new Date(this.now().getTime() - UNCONFIRMED_DAYS * 864e5));
    const accounts = state.accounts.filter((a) => a.confirmed || a.since > limit);
    return accounts.length === state.accounts.length ? state : { ...state, accounts };
  }
  private set(next: AuthState) {
    this.store.write(next);
  }
  private find(test: (a: StoredAccount) => boolean) {
    return this.state.accounts.find(test);
  }
  private save(account: StoredAccount) {
    const { accounts } = this.state;
    this.set({ ...this.state, accounts: accounts.map((a) => (a.id === account.id ? account : a)) });
  }
  private signedIn(): StoredAccount | undefined {
    const { session } = this.state;
    if (!session || session.expires <= this.now().toISOString()) return undefined;
    return this.find((a) => a.id === session.accountId);
  }
  private open(account: StoredAccount): Opened {
    const expires = new Date(this.now().getTime() + SESSION_DAYS * 864e5).toISOString();
    this.set({
      ...this.state,
      session: { accountId: account.id, expires, opened: this.now().toISOString() },
    });
    return { ok: true, account: accountView(account) };
  }
  private mail(kind: MailedLink["kind"], accountId: string): string {
    const token = newOperationId();
    const expires = new Date(this.now().getTime() + LINK_MINUTES[kind] * 6e4).toISOString();
    const links = (this.state.links ?? []).filter(
      (l) => !(l.kind === kind && l.accountId === accountId),
    );
    this.set({ ...this.state, links: [...links, { kind, token, accountId, expires }] });
    return token;
  }
  private follow(token: string, kinds: Array<MailedLink["kind"]>): MailedLink | undefined {
    const link = (this.state.links ?? []).find(
      (l) => l.token === token && kinds.includes(l.kind) && !l.used,
    );
    if (!link || link.expires <= this.now().toISOString()) return undefined;
    const links = (this.state.links ?? []).map((l) => (l === link ? { ...l, used: true } : l));
    this.set({ ...this.state, links });
    return link;
  }
  /** The account signed in, as the service answers — every change to it goes through here. */
  private change(apply: (a: StoredAccount) => StoredAccount | AuthFailure): Promise<Changed> {
    const account = this.signedIn();
    if (!account) return Promise.resolve(failed("unavailable"));
    const next = apply(account);
    if ("ok" in next) return Promise.resolve(next);
    this.save(next);
    return Promise.resolve({ ok: true, account: accountView(next) });
  }

  /* ===== The mockup's own: what a real service keeps on its side ===== */

  /** The account signed in, or why there is none — read before the first paint, at once. */
  currentNow(): { account?: Account; expired: boolean } {
    const { session } = this.state;
    if (!session) return { expired: false };
    const account = this.find((a) => a.id === session.accountId);
    if (!account) return { expired: false };
    if (session.expires <= this.now().toISOString()) return { expired: true };
    return { account: accountView(account), expired: false };
  }
  /** The account's journal, at once — read before the first paint. */
  journalNow(): JournalData | undefined {
    return this.signedIn()?.journal;
  }
  /** The journal kept on this device. */
  device(): JournalData | undefined {
    return this.state.device;
  }
  saveDevice(journal: JournalData | undefined) {
    this.set({ ...this.state, device: journal });
  }
  /** The account's journal, written back whole after every change — the mockup's shortcut. */
  saveJournal(journal: JournalData) {
    const account = this.signedIn();
    if (account) this.save({ ...account, journal });
  }
  /** The last link « mailed » — the mockup shows it instead of mailing it. */
  lastLink(kind: MailedLink["kind"]): string | undefined {
    return (this.state.links ?? []).filter((l) => l.kind === kind && !l.used).at(-1)?.token;
  }
  /** Ends the session now — what a story uses to show the « session expirée » page. */
  expire() {
    const s = this.state.session;
    if (s) this.set({ ...this.state, session: { ...s, expires: this.now().toISOString() } });
  }

  /* ===== AccountService ===== */

  current(): Promise<{ account?: Account; expired: boolean }> {
    return Promise.resolve(this.currentNow());
  }

  signIn(email: string, password: string): Promise<Opened> {
    const account = this.find((a) => sameEmail(a.email, email));
    if (!account) return Promise.resolve(failed("credentials"));
    const now = this.now();
    if (account.lockedUntil && account.lockedUntil > now.toISOString()) {
      const left = Math.ceil((Date.parse(account.lockedUntil) - now.getTime()) / 6e4);
      return Promise.resolve(failed("locked", left));
    }
    if (!account.password || account.password !== password) {
      const failures = (account.failures ?? 0) + 1;
      const locked = failures >= LOCKOUT.failures;
      this.save({
        ...account,
        failures: locked ? 0 : failures,
        lockedUntil: locked
          ? new Date(now.getTime() + LOCKOUT.minutes * 6e4).toISOString()
          : undefined,
      });
      return Promise.resolve(locked ? failed("locked", LOCKOUT.minutes) : failed("credentials"));
    }
    this.save({ ...account, failures: 0, lockedUntil: undefined });
    if (!account.confirmed) {
      this.mail("confirm", account.id);
      return Promise.resolve(failed("unconfirmed"));
    }
    return Promise.resolve(this.open(account));
  }

  signUp(fields: SignUpFields): Promise<Done> {
    const error =
      (fields.name.trim() ? undefined : "name-missing") ??
      checkEmail(fields.email) ??
      checkPassword(fields.password) ??
      (COMMON.has(fields.password.toLowerCase()) ? "password-common" : undefined);
    if (error) return Promise.resolve(failed(error));
    // An address that already has an account gets a message saying someone tried — the answer is
    // the same.
    if (this.find((a) => sameEmail(a.email, fields.email))) return Promise.resolve({ ok: true });
    const today = isoDay(this.now());
    const account: StoredAccount = {
      id: newOperationId(),
      email: fields.email.trim(),
      password: fields.password,
      name: fields.name.trim(),
      since: today,
      confirmed: false,
      passwordChanged: today,
      journal: emptyJournal(),
    };
    this.set({ ...this.state, accounts: [...this.state.accounts, account] });
    this.mail("confirm", account.id);
    return Promise.resolve({ ok: true });
  }

  confirm(code: string): Promise<Opened> {
    const link = this.follow(code, ["confirm", "email"]);
    const account = link && this.find((a) => a.id === link.accountId);
    if (!account) return Promise.resolve(failed("link-expired"));
    const confirmed: StoredAccount =
      link.kind === "email" && account.pendingEmail
        ? { ...account, email: account.pendingEmail, pendingEmail: undefined }
        : { ...account, confirmed: true };
    this.save(confirmed);
    return Promise.resolve(this.open(confirmed));
  }

  resendConfirmation(email: string): Promise<Done> {
    const waiting =
      this.find((a) => !a.confirmed && sameEmail(a.email, email)) ??
      this.find((a) => !!a.pendingEmail && sameEmail(a.pendingEmail, email));
    if (waiting) this.mail(waiting.confirmed ? "email" : "confirm", waiting.id);
    return Promise.resolve({ ok: true });
  }

  forgot(email: string): Promise<Done> {
    const account = this.find((a) => a.confirmed && sameEmail(a.email, email));
    if (account) this.mail("reset", account.id);
    return Promise.resolve({ ok: true });
  }

  reset(code: string, password: string): Promise<Opened> {
    const short = checkPassword(password);
    if (short) return Promise.resolve(failed(short));
    const link = this.follow(code, ["reset"]);
    const account = link && this.find((a) => a.id === link.accountId);
    if (!account) return Promise.resolve(failed("link-expired"));
    const changed = { ...account, password, passwordChanged: isoDay(this.now()), failures: 0 };
    this.save(changed);
    return Promise.resolve(this.open(changed));
  }

  /**
   * Google — simulated: it answers with the address it knows, the account linked to it opens (or
   * the one at that address, which it links — taking over one never confirmed and dropping its
   * password), or a new one, confirmed and without a password.
   */
  google(_returnTo?: string, link = false): GoogleWay {
    const { email, name } = this.options.google ?? { email: "explorer@example.com", name: "Lou" };
    return {
      run: () => {
        const signedIn = this.signedIn();
        if (signedIn && link) {
          if (!this.recent()) return Promise.resolve(failed("reauthenticate"));
          const linked = { ...signedIn, google: email };
          this.save(linked);
          return Promise.resolve({ ok: true, account: accountView(linked) });
        }
        const found =
          this.find((a) => !!a.google && sameEmail(a.google, email)) ??
          this.find((a) => sameEmail(a.email, email));
        if (found) {
          const linked: StoredAccount = found.confirmed
            ? { ...found, google: email }
            : { ...found, google: email, confirmed: true, password: undefined };
          this.save(linked);
          return Promise.resolve(this.open(linked));
        }
        const account: StoredAccount = {
          id: newOperationId(),
          email,
          name,
          since: isoDay(this.now()),
          google: email,
          confirmed: true,
          journal: emptyJournal(),
        };
        this.set({ ...this.state, accounts: [...this.state.accounts, account] });
        return Promise.resolve(this.open(account));
      },
    };
  }

  signOut(): Promise<void> {
    this.set({ ...this.state, session: undefined });
    return Promise.resolve();
  }

  update(change: { name?: string; photo?: string | null }): Promise<Changed> {
    return this.change((a) => ({
      ...a,
      ...(change.name !== undefined && { name: change.name.trim() || a.name }),
      ...(change.photo !== undefined && { photo: change.photo ?? undefined }),
    }));
  }

  /**
   * What a change of address, a password or a deletion asks first, as the API does: the current password when
   * there is one (a wrong one counts toward the lockout), a session opened less than ten minutes
   * ago otherwise.
   */
  private reauthenticated(
    account: StoredAccount,
    current: string | undefined,
  ): AuthFailure | undefined {
    if (account.password) {
      if (account.password === current) return undefined;
      const failures = (account.failures ?? 0) + 1;
      const locked = failures >= LOCKOUT.failures;
      this.save({
        ...account,
        failures: locked ? 0 : failures,
        lockedUntil: locked
          ? new Date(this.now().getTime() + LOCKOUT.minutes * 6e4).toISOString()
          : undefined,
      });
      return failed("password-wrong");
    }
    return this.recent() ? undefined : failed("reauthenticate");
  }

  /** The session opened less than ten minutes ago. */
  private recent(): boolean {
    const opened = this.state.session?.opened;
    return !!opened && this.now().getTime() - Date.parse(opened) < REAUTH_MINUTES * 6e4;
  }

  changeEmail(email: string, current: string | undefined): Promise<Changed> {
    const invalid = checkEmail(email);
    if (invalid) return Promise.resolve(failed(invalid));
    const account = this.signedIn();
    if (!account) return Promise.resolve(failed("unavailable"));
    const refused = this.reauthenticated(account, current);
    if (refused) return Promise.resolve(refused);
    // The link goes to the new address — whatever account the address may have: no « taken ».
    const next = { ...account, pendingEmail: email.trim() };
    this.save(next);
    this.mail("email", account.id);
    return Promise.resolve({ ok: true, account: accountView(next) });
  }

  changePassword(current: string | undefined, next: string): Promise<Changed> {
    const short = checkPassword(next);
    if (short) return Promise.resolve(failed(short));
    const account = this.signedIn();
    const refused = account && this.reauthenticated(account, current);
    if (refused) return Promise.resolve(refused);
    return this.change((a) => ({ ...a, password: next, passwordChanged: isoDay(this.now()) }));
  }

  unlinkGoogle(): Promise<Changed> {
    return this.change((a) => (a.password ? { ...a, google: undefined } : failed("last-method")));
  }

  exportJournal(): Promise<unknown> {
    const account = this.signedIn();
    return Promise.resolve(
      account && {
        account: { ...accountView(account), confirmed: account.confirmed },
        journal: account.journal,
      },
    );
  }

  remove(current: string | undefined): Promise<Done> {
    const account = this.signedIn();
    if (!account) return Promise.resolve(failed("unavailable"));
    const refused = this.reauthenticated(account, current);
    if (refused) return Promise.resolve(refused);
    this.set({
      ...this.state,
      accounts: this.state.accounts.filter((a) => a.id !== account.id),
      session: undefined,
    });
    return Promise.resolve({ ok: true });
  }

  journal(): Promise<JournalData> {
    return Promise.resolve(reviveJournal(this.signedIn()?.journal));
  }

  merge(
    device: JournalData,
    mergeId: string,
  ): Promise<{ journal: JournalData; report: MergeReport }> {
    const account = this.signedIn();
    if (!account) return Promise.reject(new Error("No session"));
    const journal = reviveJournal(account.journal);
    if (account.applied?.includes(mergeId))
      return Promise.resolve({ journal, report: { stamps: 0, labels: 0, lines: 0 } });
    const merged = mergeJournals(journal, reviveJournal(device), this.options.labelsOf);
    this.save({
      ...account,
      journal: merged.journal,
      applied: [...(account.applied ?? []), mergeId],
    });
    return Promise.resolve(merged);
  }

  write(op: JournalOp, opId: string): Promise<JournalData> {
    const account = this.signedIn();
    if (!account) return Promise.reject(new Error("No session"));
    const journal = reviveJournal(account.journal);
    if (account.applied?.includes(opId)) return Promise.resolve(journal);
    const next = applyJournalOp(journal, op);
    this.save({ ...account, journal: next, applied: [...(account.applied ?? []), opId] });
    return Promise.resolve(next);
  }
}
