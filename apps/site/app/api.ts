import {
  applyJournalOp,
  DEFAULT_PREFS,
  emptyJournal,
  isoDate,
  newOperationId,
  reviveJournal,
  type Account,
  type AccountService,
  type AuthError,
  type AuthFailure,
  type Changed,
  type Done,
  type History,
  type JournalData,
  type JournalOp,
  type Lang,
  type MergeReport,
  type Opened,
} from "@atlas-gourmand/site";
import { DEFAULT_DISPLAY } from "@atlas-gourmand/ui";
import { robotProof, type RobotAction } from "./turnstile";

/*
 * The account over the API (ADR 0019): the API holds the session in its own cookie, the browser
 * never holds a token, and every state-changing call carries `X-CSRF: 1`. The API may be asleep
 * (ADR 0020): a call waits for it, two minutes at most, and is said « unavailable » past that; a
 * sign-in page wakes it at the reader's first gesture.
 */

/** The API's origin, from the build (`VITE_API_ORIGIN`): none — a preview — and there is no account. */
export const API_ORIGIN: string | undefined =
  (import.meta.env.VITE_API_ORIGIN as string | undefined)?.trim().replace(/\/+$/, "") || undefined;

/** The mark a return from Google carries: its session opened, the merge runs (`session.ts`). */
export const GOOGLE_MARK = "opened";

/** Where « Continuer avec Google » comes back to: the page, marked. */
export function googleReturn(path: string): string {
  return `${path}${path.includes("?") ? "&" : "?"}${GOOGLE_MARK}=google`;
}

/**
 * How long a call waits for an API that wakes up (ADR 0020): a few seconds for the API, and up to
 * a minute more for its database, which a sign-in page wakes first (`POST /wake`). `test:host`
 * holds the API in production to it.
 */
const WAKE_MS = 120_000;

/** How long the API stays awake once called: Container Apps keeps a replica five minutes. */
const AWAKE_MS = 4 * 60_000;

/** An answer the API gave, read: its status, its body, the problem's code when it refused. */
interface Answer {
  status: number;
  body: unknown;
  code?: string;
  retryAfter?: number;
}

/** The API couldn't be reached in time, or couldn't answer: offline, still asleep, its database closed. */
export class Unreachable extends Error {
  constructor() {
    super("The API didn't answer");
  }
}

/** A call answered 401: there is no session, or it ran out. */
export class SignedOut extends Error {
  constructor() {
    super("No session");
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * One call to the API, waiting while it wakes: a network failure or the ingress's 502/503/504
 * is tried again until the time is up. Never throws for a refusal: the answer says it.
 */
async function call(
  method: string,
  path: string,
  { body, operation, proof }: { body?: unknown; operation?: string; proof?: string } = {},
): Promise<Answer> {
  if (!API_ORIGIN) throw new Unreachable();
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (method !== "GET") headers["X-CSRF"] = "1";
  if (operation) headers["Idempotency-Key"] = operation;
  if (proof) headers["X-Turnstile"] = proof;
  const until = Date.now() + WAKE_MS;
  for (let wait = 500; ; wait = Math.min(wait * 2, 5_000)) {
    let response: Response | undefined;
    try {
      response = await fetch(`${API_ORIGIN}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        credentials: "include",
        // A journal's write outlives the page that made it (a link followed at once); a merge or
        // a photo is too big for it, and waits for its answer anyway.
        keepalive: method !== "GET" && path.startsWith("/journal/") && path !== "/journal/merge",
        signal: AbortSignal.timeout(Math.max(1_000, until - Date.now())),
      });
    } catch {
      response = undefined;
    }
    if (response && ![502, 503, 504].includes(response.status)) return read(response);
    if (Date.now() + wait >= until) throw new Unreachable();
    await sleep(wait);
  }
}

/**
 * An answer that says nothing of the call itself: the API failed (its database closed answers 500)
 * or asks to wait. What was asked still stands, and is asked again later.
 */
const unanswered = ({ status }: Answer) => status >= 500 || status === 429;

async function read(response: Response): Promise<Answer> {
  const text = await response.text();
  let body: unknown;
  try {
    body = text ? JSON.parse(text) : undefined;
  } catch {
    body = text;
  }
  const problem = (body ?? {}) as { code?: unknown; minutes?: unknown };
  return {
    status: response.status,
    body,
    code: typeof problem.code === "string" ? problem.code : undefined,
    retryAfter: typeof problem.minutes === "number" ? problem.minutes : undefined,
  };
}

const AUTH_ERRORS: readonly AuthError[] = [
  "credentials",
  "locked",
  "unconfirmed",
  "email-invalid",
  "name-missing",
  "password-short",
  "password-common",
  "password-wrong",
  "link-expired",
  "last-method",
  "reauthenticate",
  "robot",
];

/** A refusal, in the screens' words: the problem's code, or « unavailable » for anything else. */
function failure(answer: Answer): AuthFailure {
  const error = AUTH_ERRORS.find((e) => e === answer.code) ?? "unavailable";
  return error === "locked"
    ? { ok: false, error, retryAfter: answer.retryAfter }
    : { ok: false, error };
}

/** What the API answers of an account. */
interface AccountAnswer {
  id: string;
  name: string;
  email: string;
  pendingEmail?: string | null;
  since: string;
  hasPassword: boolean;
  passwordChangedAt?: string | null;
  google: boolean;
  photo?: string | null;
}

/** The account as the screens read it. */
export function toAccount(a: AccountAnswer): Account {
  return {
    id: a.id,
    name: a.name,
    email: a.email,
    pendingEmail: a.pendingEmail ?? undefined,
    since: a.since.slice(0, 10),
    // The API says whether Google opens the account, not with which address: the account's stands in.
    google: a.google ? a.email : undefined,
    hasPassword: a.hasPassword,
    passwordChanged: a.passwordChangedAt?.slice(0, 10) ?? undefined,
    photo: a.photo ?? undefined,
  };
}

/** The local day of an instant the API wrote: the date written beside a stamp. */
const localDay = (instant: string) => {
  const d = new Date(instant);
  return Number.isNaN(d.getTime()) ? instant.slice(0, 10) : isoDate(d);
};

/** What the API answers of a journal (`JournalResponse`). */
interface JournalAnswer {
  stamps: Array<{ recipeId: string; firstStampedAt: string; times: number }>;
  favorites: Array<{ recipeId: string; keptAt: string }>;
  [part: string]: unknown;
}

/** The API's journal as the site holds it (`JournalData`), every part read as the device's is. */
export function toJournal(answer: JournalAnswer): JournalData {
  const { stamps, favorites, ...rest } = answer;
  return reviveJournal(
    {
      ...rest,
      cooked: stamps.map((s) => ({ id: s.recipeId, date: localDay(s.firstStampedAt) })),
      cookedTimes: Object.fromEntries(stamps.map((s) => [s.recipeId, s.times])),
      favorites: favorites.map((f) => f.recipeId),
    },
    emptyJournal(),
  );
}

/** The device's reader said a preference: anything but the defaults. */
export const prefsSaid = (device: JournalData) =>
  JSON.stringify(device.prefs) !== JSON.stringify(DEFAULT_PREFS);

/**
 * The device's journal as a merge sends it (`MergeRequest`). The preferences and the display are
 * left out while the reader said none: the account would keep the defaults as theirs, and ignore
 * what another device says next — their allergies.
 */
export function toMergeRequest(device: JournalData) {
  return {
    stamps: device.cooked.map((c) => ({
      recipe: c.id,
      date: c.date,
      times: device.cookedTimes[c.id] ?? 1,
    })),
    favorites: device.favorites,
    prefs: prefsSaid(device) ? device.prefs : undefined,
    display:
      JSON.stringify(device.display) === JSON.stringify(DEFAULT_DISPLAY)
        ? undefined
        : device.display,
    choices: device.choices,
    history: device.history,
    seenLabels: device.seenLabels,
    basket: device.basket,
    checked: device.checked,
    layouts: device.layouts,
  };
}

/** The steps of history one write adds, as the API takes them (`HistoryEvent`), one a call. */
export function historyEvents(history: Partial<History>): Array<Record<string, string>> {
  const events: Array<Record<string, string>> = [];
  for (const s of history.sheets ?? [])
    events.push({ kind: "sheet", tab: s.tab, id: s.id, date: s.date });
  if (history.mapRegion) events.push({ kind: "map-region", date: history.mapRegion });
  for (const [system, date] of Object.entries(history.conversions ?? {}))
    if (date) events.push({ kind: "conversion", system, date });
  for (const f of history.filled ?? [])
    events.push({ kind: "filled", recipe: f.recipe, date: f.date });
  if (history.preparation) events.push({ kind: "preparation", ...history.preparation });
  for (const l of history.listsDone ?? [])
    events.push({ kind: "list-done", store: l.store, date: l.date });
  if (history.arranged) events.push({ kind: "arranged", date: history.arranged });
  if (history.worldShop) events.push({ kind: "world-shop", ...history.worldShop });
  return events;
}

/**
 * When a stamp was struck, as the API takes it: now when it was today, the day's noon otherwise —
 * never later than now, which the API refuses: noon UTC of yesterday is still to come far east.
 */
export function stampedAt(date: string): string {
  const now = new Date().toISOString();
  const noon = `${date}T12:00:00.000Z`;
  return date === isoDate() || noon > now ? now : noon;
}

/** A write refused by the API: the copy goes back to what the API holds. */
export class Refused extends Error {
  constructor(readonly status: number) {
    super(`The API refused the write (${status})`);
  }
}

/** One write sent to the API; throws `Unreachable`, `SignedOut` or `Refused`. */
async function send(op: JournalOp, operation: string): Promise<void> {
  const id = encodeURIComponent;
  const calls: Array<[string, string, unknown?]> = [];
  switch (op.kind) {
    case "stamp":
      calls.push([
        "POST",
        "/journal/stamps",
        { recipeId: op.recipe, stampedAt: stampedAt(op.date) },
      ]);
      break;
    case "favorite":
      calls.push([op.kept ? "PUT" : "DELETE", `/journal/favorites/${id(op.recipe)}`]);
      break;
    case "prefs":
      calls.push(["PUT", "/journal/prefs", op.prefs]);
      break;
    case "display":
      calls.push(["PUT", "/journal/display", op.display]);
      break;
    case "choice":
      calls.push(
        op.choice
          ? ["PUT", `/journal/choices/${id(op.recipe)}`, op.choice]
          : ["DELETE", `/journal/choices/${id(op.recipe)}`],
      );
      break;
    case "history":
      for (const event of historyEvents(op.history))
        calls.push(["POST", "/journal/history", event]);
      break;
    case "seenLabels":
      calls.push(["PUT", "/journal/seen-labels", { labels: op.labels }]);
      break;
    case "basket":
      calls.push(["PUT", "/journal/basket", { basket: op.basket, checked: op.checked }]);
      break;
    case "layout":
      calls.push(["PUT", `/journal/layouts/${id(op.store)}`, op.layout]);
      break;
  }
  // A write of several steps (a history's) sends each under its own id but the first. Only `filled`
  // and `listsDone` add up when repeated, and they come first in what the site writes.
  for (const [index, [method, path, body]] of calls.entries()) {
    const answer = await call(method, path, {
      body,
      operation: index === 0 ? operation : newOperationId(),
    });
    if (answer.status === 401) throw new SignedOut();
    if (unanswered(answer)) throw new Unreachable();
    if (answer.status >= 400) throw new Refused(answer.status);
  }
}

/** Whether a write's failure is worth keeping for later: the API wasn't reached. */
export const isUnreachable = (e: unknown) => e instanceof Unreachable;

/** The account's service, over the API (`AccountService`). */
export class ApiAccounts implements AccountService {
  /** The journal the API last answered, a write applied to it — what `write` answers. */
  private last: JournalData = emptyJournal();

  /** When a gesture last woke the API, so that the next ones don't. */
  private woken = -Infinity;

  /**
   * `POST /wake` alone wakes the database: an API that starts leaves it asleep (ADR 0020), so that
   * nobody but a reader spends its free month.
   */
  wake() {
    if (!API_ORIGIN || Date.now() - this.woken < AWAKE_MS) return;
    this.woken = Date.now();
    // Its answer doesn't matter: the reader's own call waits for the API all the same.
    call("POST", "/wake").catch(() => {});
  }

  /** The account signed in, none when the API says so (401); throws when it can't say. */
  async current(): Promise<{ account?: Account; expired: boolean }> {
    const answer = await call("GET", "/account");
    if (answer.status === 200)
      return { account: toAccount(answer.body as AccountAnswer), expired: false };
    if (answer.status !== 401) throw new Unreachable();
    return { expired: false };
  }

  private async opened(method: string, path: string, body: unknown): Promise<Opened> {
    try {
      const answer = await call(method, path, { body });
      return answer.status === 200
        ? { ok: true, account: toAccount(answer.body as AccountAnswer) }
        : failure(answer);
    } catch {
      return { ok: false, error: "unavailable" };
    }
  }

  /** A form that sends an email: a proof that a person sends it first (ADR 0022), then the call. */
  private async mailed(action: RobotAction, fields: object, lang: Lang): Promise<Done> {
    const checked = await robotProof(action, lang);
    if ("error" in checked) return { ok: false, error: checked.error };
    try {
      const answer = await call("POST", `/auth/${action}`, {
        body: { ...fields, language: lang },
        proof: checked.proof,
      });
      return answer.status < 300 ? { ok: true } : failure(answer);
    } catch {
      return { ok: false, error: "unavailable" };
    }
  }

  private async changed(method: string, path: string, body?: unknown): Promise<Changed> {
    try {
      const answer = await call(method, path, { body });
      if (answer.status === 202) return this.account();
      return answer.status === 200
        ? { ok: true, account: toAccount(answer.body as AccountAnswer) }
        : failure(answer);
    } catch {
      return { ok: false, error: "unavailable" };
    }
  }

  private async account(): Promise<Changed> {
    const answer = await call("GET", "/account");
    return answer.status === 200
      ? { ok: true, account: toAccount(answer.body as AccountAnswer) }
      : failure(answer);
  }

  signIn(email: string, password: string): Promise<Opened> {
    return this.opened("POST", "/auth/sign-in", { email, password });
  }

  signUp(fields: { name: string; email: string; password: string }, lang: Lang): Promise<Done> {
    return this.mailed("sign-up", fields, lang);
  }

  /**
   * The link's code is the query the email's link carried (`user=…&code=…`, and `email=…` for a
   * new address), handed whole by the confirmation page.
   */
  confirm(code: string): Promise<Opened> {
    const query = new URLSearchParams(code);
    const user = query.get("user");
    const token = query.get("code");
    const email = query.get("email");
    if (!user || !token) return Promise.resolve({ ok: false, error: "link-expired" });
    return email
      ? this.opened("POST", "/auth/email/confirm", { user, email, code: token })
      : this.opened("POST", "/auth/confirm", { user, code: token });
  }

  resendConfirmation(email: string, lang: Lang): Promise<Done> {
    return this.mailed("resend-confirmation", { email }, lang);
  }

  forgot(email: string, lang: Lang): Promise<Done> {
    return this.mailed("forgot", { email }, lang);
  }

  reset(code: string, password: string): Promise<Opened> {
    const query = new URLSearchParams(code);
    const user = query.get("user");
    const token = query.get("code");
    if (!user || !token) return Promise.resolve({ ok: false, error: "link-expired" });
    return this.opened("POST", "/auth/reset", { user, code: token, password });
  }

  google(returnTo: string, link = false) {
    // Linking opens no session: the page comes back as it was, its account read again.
    const back = encodeURIComponent(link ? returnTo : googleReturn(returnTo));
    return { href: `${API_ORIGIN}/auth/google?return=${back}${link ? "&link=true" : ""}` };
  }

  async signOut(): Promise<void> {
    try {
      await call("POST", "/auth/sign-out");
    } catch {
      // The API asleep: the session it holds runs out on its own, the device forgets it now.
    }
  }

  async update(change: { name?: string; photo?: string | null }): Promise<Changed> {
    let result: Changed = { ok: false, error: "unavailable" };
    if (change.name !== undefined)
      result = await this.changed("PATCH", "/account", { name: change.name });
    if (change.photo !== undefined && (change.name === undefined || result.ok))
      result =
        change.photo === null
          ? await this.changed("DELETE", "/account/photo")
          : await this.changed("PUT", "/account/photo", { photo: change.photo });
    return result;
  }

  changeEmail(email: string, current: string | undefined): Promise<Changed> {
    return this.changed("POST", "/account/email", { email, current });
  }

  changePassword(current: string | undefined, next: string): Promise<Changed> {
    return this.changed("POST", "/account/password", { current, password: next });
  }

  unlinkGoogle(): Promise<Changed> {
    return this.changed("DELETE", "/account/logins/google");
  }

  async exportJournal(): Promise<unknown> {
    const answer = await call("GET", "/account/export");
    if (answer.status !== 200) throw new Unreachable();
    return answer.body;
  }

  async remove(current: string | undefined): Promise<Done> {
    try {
      const answer = await call("DELETE", "/account", { body: { current } });
      return answer.status < 300 ? { ok: true } : failure(answer);
    } catch {
      return { ok: false, error: "unavailable" };
    }
  }

  async journal(): Promise<JournalData> {
    const answer = await call("GET", "/journal");
    if (answer.status === 401) throw new SignedOut();
    if (answer.status !== 200) throw new Refused(answer.status);
    this.last = toJournal(answer.body as JournalAnswer);
    return this.last;
  }

  async merge(
    device: JournalData,
    mergeId: string,
  ): Promise<{ journal: JournalData; report: MergeReport }> {
    const answer = await call("POST", "/journal/merge", {
      body: toMergeRequest(device),
      operation: mergeId,
    });
    if (answer.status === 401) throw new SignedOut();
    if (answer.status !== 200) throw new Refused(answer.status);
    const merged = answer.body as { journal: JournalAnswer; stamps: number; lines: number };
    this.last = toJournal(merged.journal);
    // The labels the merge brought are counted by the app, which knows their rules.
    return {
      journal: this.last,
      report: { stamps: merged.stamps, lines: merged.lines, labels: 0 },
    };
  }

  async write(op: JournalOp, opId: string): Promise<JournalData> {
    await send(op, opId);
    this.last = applyJournalOp(this.last, op);
    return this.last;
  }
}
