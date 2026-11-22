import type { JournalData } from "./journal";

/*
 * The mockup's account service — fake, and said to be: accounts and the session live in memory and
 * in `localStorage`, nothing leaves the browser. It answers like a real one would (one message for a
 * wrong address or a wrong password, never whether an address has an account), so the screens are
 * built against the right shapes; the app will swap it for the real service behind the same calls.
 */

export type Provider = "google" | "apple";

export interface Account {
  id: string;
  email: string;
  /** Absent when the account was opened through Google or Apple alone */
  password?: string;
  /** First name or nickname — what the journal calls the reader; nobody else sees it */
  name: string;
  /** A passport photo, as a data URL — the header then shows it in a round */
  photo?: string;
  /** The day the account was opened (ISO) */
  since: string;
  /** The providers linked, with the address each knows */
  providers: Partial<Record<Provider, string>>;
  /** The address was confirmed through the link sent to it */
  verified: boolean;
  /** The day the password last changed (ISO) */
  passwordChanged?: string;
  journal: JournalData;
}

export interface Session {
  accountId: string;
  /** When it ends (ISO date-time): past it, the reader signs in again and comes back where they were */
  expires: string;
}

/**
 * What the browser keeps for the site: the journal of this device (no account needed), and — the
 * fake part — the accounts a real service would keep on its servers.
 */
export interface AuthState {
  /** The journal kept on this device, without an account */
  device?: JournalData;
  accounts: Account[];
  session?: Session;
  /** A password reset link waiting to be followed — the mockup shows it instead of mailing it */
  reset?: { token: string; email: string; expires: string; used?: boolean };
}

/** Where the service keeps its state — `localStorage` in the mockup, memory in stories and tests. */
export interface AuthStore {
  read(): AuthState;
  write(state: AuthState): void;
}

/** A password must be at least this long — a sentence works well. */
export const PASSWORD_MIN = 10;
/** A session lasts thirty days. */
const SESSION_DAYS = 30;
/** A reset link serves once, for an hour. */
const RESET_MINUTES = 60;

const STATE_KEY = "atlas-gourmand:auth";

/** The service's state in `localStorage` — what a reload finds. */
export function localAuthStore(seed: () => AuthState): AuthStore {
  return {
    read() {
      try {
        const raw = localStorage.getItem(STATE_KEY);
        if (raw) return JSON.parse(raw) as AuthState;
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
  let state = initial;
  return {
    read: () => state,
    write: (next) => {
      state = next;
    },
  };
}

export type AuthError =
  /** An address and a password that don't go together — never which of the two */
  | "credentials"
  | "email-invalid"
  | "email-taken"
  | "name-missing"
  | "password-short"
  /** A reset link already used, or past its hour */
  | "link-expired"
  /** The last way into the account can't be removed */
  | "last-method";

export type AuthResult = { ok: true; account: Account } | { ok: false; error: AuthError };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const sameEmail = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
const isoDay = (d: Date) => d.toISOString().slice(0, 10);

/** A random id, from the browser's crypto when there is one. */
function newId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
  }
}

/** What a field says of itself before the service is even asked. */
export function checkEmail(email: string): AuthError | undefined {
  return EMAIL.test(email.trim()) ? undefined : "email-invalid";
}
export function checkPassword(password: string): AuthError | undefined {
  return password.length >= PASSWORD_MIN ? undefined : "password-short";
}

export class FakeAuth {
  constructor(
    private store: AuthStore,
    private now: () => Date = () => new Date(),
  ) {}

  private get state() {
    return this.store.read();
  }
  private set(next: AuthState) {
    this.store.write(next);
  }
  private open(account: Account): Account {
    const expires = new Date(this.now().getTime() + SESSION_DAYS * 864e5).toISOString();
    this.set({ ...this.state, session: { accountId: account.id, expires } });
    return account;
  }

  /** The journal kept on this device. */
  device(): JournalData | undefined {
    return this.state.device;
  }
  saveDevice(journal: JournalData | undefined) {
    this.set({ ...this.state, device: journal });
  }

  /** The account signed in, or why there is none: never signed in, or a session that ran out. */
  current(): { account?: Account; expired: boolean } {
    const { session, accounts } = this.state;
    if (!session) return { expired: false };
    const account = accounts.find((a) => a.id === session.accountId);
    if (!account) return { expired: false };
    if (session.expires <= this.now().toISOString()) return { expired: true };
    return { account, expired: false };
  }

  signIn(email: string, password: string): AuthResult {
    const account = this.state.accounts.find((a) => sameEmail(a.email, email));
    if (!account || !account.password || account.password !== password)
      return { ok: false, error: "credentials" };
    return { ok: true, account: this.open(account) };
  }

  /** A new account, carrying the journal kept on the device. */
  signUp(
    fields: { name: string; email: string; password: string },
    journal: JournalData,
  ): AuthResult {
    const error =
      (fields.name.trim() ? undefined : "name-missing") ??
      checkEmail(fields.email) ??
      (this.state.accounts.some((a) => sameEmail(a.email, fields.email))
        ? "email-taken"
        : undefined) ??
      checkPassword(fields.password);
    if (error) return { ok: false, error };
    const today = isoDay(this.now());
    const account: Account = {
      id: newId(),
      email: fields.email.trim(),
      password: fields.password,
      name: fields.name.trim(),
      since: today,
      providers: {},
      verified: false,
      passwordChanged: today,
      journal,
    };
    this.set({ ...this.state, accounts: [...this.state.accounts, account] });
    return { ok: true, account: this.open(account) };
  }

  /**
   * Through Google or Apple — simulated: the provider answers with the address it knows (`email`),
   * the account linked to it opens, or the one at that address (which it then links), or a new one.
   */
  withProvider(
    provider: Provider,
    email: string,
    name: string,
    journal: JournalData,
  ): { account: Account; created: boolean } {
    const { accounts } = this.state;
    const linked =
      accounts.find((a) => a.providers[provider] && sameEmail(a.providers[provider]!, email)) ??
      accounts.find((a) => sameEmail(a.email, email));
    if (linked) {
      const account = { ...linked, providers: { ...linked.providers, [provider]: email } };
      this.save(account);
      return { account: this.open(account), created: false };
    }
    const account: Account = {
      id: newId(),
      email,
      name,
      since: isoDay(this.now()),
      providers: { [provider]: email },
      verified: true,
      journal,
    };
    this.set({ ...this.state, accounts: [...accounts, account] });
    return { account: this.open(account), created: true };
  }

  signOut() {
    this.set({ ...this.state, session: undefined });
  }

  /** Writes an account back — its journal after every change, its name, its photo… */
  save(account: Account) {
    this.set({
      ...this.state,
      accounts: this.state.accounts.map((a) => (a.id === account.id ? account : a)),
    });
  }

  /** The address confirmed — in the mockup, from the banner's link. */
  verify(accountId: string) {
    const account = this.state.accounts.find((a) => a.id === accountId);
    if (account) this.save({ ...account, verified: true });
  }

  /**
   * A reset link — the mockup hands back its token instead of mailing it. Answers the same whether
   * the address has an account or not.
   */
  requestReset(email: string): string {
    const token = newId();
    const expires = new Date(this.now().getTime() + RESET_MINUTES * 6e4).toISOString();
    this.set({ ...this.state, reset: { token, email, expires } });
    return token;
  }

  /** The reset link is still good: unused, within its hour. */
  resetValid(token: string): boolean {
    const r = this.state.reset;
    return !!r && r.token === token && !r.used && r.expires > this.now().toISOString();
  }

  resetPassword(token: string, password: string): AuthResult {
    if (!this.resetValid(token)) return { ok: false, error: "link-expired" };
    const short = checkPassword(password);
    if (short) return { ok: false, error: short };
    const r = this.state.reset!;
    const account = this.state.accounts.find((a) => sameEmail(a.email, r.email));
    this.set({ ...this.state, reset: { ...r, used: true } });
    if (!account) return { ok: false, error: "link-expired" };
    const changed = { ...account, password, passwordChanged: isoDay(this.now()) };
    this.save(changed);
    return { ok: true, account: this.open(changed) };
  }

  /** Changes the password of the account signed in. */
  changePassword(account: Account, password: string): AuthResult {
    const short = checkPassword(password);
    if (short) return { ok: false, error: short };
    const changed = { ...account, password, passwordChanged: isoDay(this.now()) };
    this.save(changed);
    return { ok: true, account: changed };
  }

  /** Changes the address — it then waits to be confirmed. */
  changeEmail(account: Account, email: string): AuthResult {
    const error =
      checkEmail(email) ??
      (this.state.accounts.some((a) => a.id !== account.id && sameEmail(a.email, email))
        ? "email-taken"
        : undefined);
    if (error) return { ok: false, error };
    const changed = { ...account, email: email.trim(), verified: false };
    this.save(changed);
    return { ok: true, account: changed };
  }

  link(account: Account, provider: Provider): Account {
    const changed = { ...account, providers: { ...account.providers, [provider]: account.email } };
    this.save(changed);
    return changed;
  }

  /** Unlinks a provider — never the last way in: a password, or another provider, must remain. */
  unlink(account: Account, provider: Provider): AuthResult {
    const others = Object.keys(account.providers).filter((p) => p !== provider);
    if (!account.password && others.length === 0) return { ok: false, error: "last-method" };
    const providers = { ...account.providers };
    delete providers[provider];
    const changed = { ...account, providers };
    this.save(changed);
    return { ok: true, account: changed };
  }

  /** Deletes the account and closes its session. */
  remove(accountId: string) {
    this.set({
      ...this.state,
      accounts: this.state.accounts.filter((a) => a.id !== accountId),
      session: undefined,
    });
  }

  /** Ends the session now — what a story uses to show the « session expirée » page. */
  expire() {
    const s = this.state.session;
    if (s) this.set({ ...this.state, session: { ...s, expires: this.now().toISOString() } });
  }
}
