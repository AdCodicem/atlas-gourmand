import {
  applyJournalOp,
  emptyJournal,
  hasContent,
  newOperationId,
  reviveJournal,
  type Account,
  type JournalData,
  type JournalOp,
  type MergeReport,
  type Notice,
} from "@atlas-gourmand/site";
import { DEFAULT_DISPLAY, readDisplayPrefs } from "@atlas-gourmand/ui";
import {
  ApiAccounts,
  API_ORIGIN,
  GOOGLE_MARK,
  isUnreachable,
  prefsSaid,
  Refused,
  SignedOut,
} from "./api";
import { getDevice, resetDevice } from "./device";
import { keepDisplayWith, showDisplay } from "./display";

/*
 * The account on the site (M06, « The merge on sign-in »): signed in, the device keeps a copy of
 * the account's journal (`atlas-gourmand:account`, with the account), drawn at once and then the
 * API's answer; a write is shown at once, sent to the API, rolled back if the API refuses it, and
 * kept in an outbox (`atlas-gourmand:outbox`) when it can't reach it. A session that opens merges
 * the device's journal into the account's, once, and empties the device. Nothing here is read
 * during the prerender: every page is drawn signed out, and its reader's session follows.
 */

/** The account's service — none without an API (a preview): the journal stays on the device. */
export const accounts = API_ORIGIN ? new ApiAccounts() : undefined;

/** Where the device keeps the account's copy: `{ account, journal }`. */
export const COPY_KEY = "atlas-gourmand:account";
/** Where the device keeps the writes the API hasn't taken yet: `[{ op, id, account }]`. */
export const OUTBOX_KEY = "atlas-gourmand:outbox";
/** The merge under way: its id, kept so a retry after a failure never merges twice. */
export const MERGE_KEY = "atlas-gourmand:merge";

/** A write waiting for the API, with its operation id and the account it belongs to. */
interface Waiting {
  op: JournalOp;
  id: string;
  account: string;
}

export interface Session {
  /** The account signed in, as last known */
  account?: Account;
  /**
   * Its journal: the copy, then the API's. None while the API hasn't answered it yet: the device's
   * stays in force, so nothing is written over what the account holds.
   */
  journal?: JournalData;
  /** What a banner says, once */
  notice?: Notice;
  /** A session that ran out: the reader is sent to sign in, and back */
  expired: boolean;
  /** How many times a journal was handed whole (a sign-in, a refresh, a sign-out): no label sticks for it */
  replaced: number;
}

const SIGNED_OUT: Session = { expired: false, replaced: 0 };

const listeners = new Set<() => void>();
let session: Session | undefined;

const notify = () => {
  for (const listener of listeners) listener();
};

function set(next: Omit<Session, "replaced">, whole = false) {
  const replaced = (session?.replaced ?? 0) + (whole ? 1 : 0);
  session = { ...next, replaced };
  notify();
}

function load<T>(key: string): T | undefined {
  try {
    return (JSON.parse(localStorage.getItem(key) ?? "null") as T | null) ?? undefined;
  } catch {
    return undefined;
  }
}

function save(key: string, value: unknown) {
  try {
    if (value === undefined) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage refused: the session holds for this page only.
  }
}

/** The copy the device keeps, read once: a page draws it before the API answers. */
function read(): Session {
  if (!accounts) return SIGNED_OUT;
  const copy = load<{ account?: Account; journal?: unknown }>(COPY_KEY);
  if (!copy?.account) return SIGNED_OUT;
  return {
    account: copy.account,
    journal: copy.journal ? reviveJournal(copy.journal, emptyJournal()) : undefined,
    expired: false,
    replaced: 0,
  };
}

function keepCopy(account: Account | undefined, journal: JournalData | undefined) {
  save(COPY_KEY, account ? { account, journal } : undefined);
}

export function subscribeSession(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) boot();
  return () => listeners.delete(listener);
}

export const getSession = () => (session ??= read());
export const getServerSession = () => SIGNED_OUT;

/* ===== What the frame hands in ============================================================ */

/** The labels a journal has earned — the frame knows their rules, read from the root's data. */
let labelsOf: (journal: JournalData) => string[] = () => [];

export function countLabelsWith(rules: (journal: JournalData) => string[]) {
  labelsOf = rules;
}

/**
 * The account's display, put on the page: it replaces the device's look once signed in — when the
 * account says one. An account that never set it leaves the device's as it is: the display adds,
 * it never takes away.
 */
const showAccountDisplay = (journal: JournalData) => {
  if (JSON.stringify(journal.display) !== JSON.stringify(DEFAULT_DISPLAY))
    showDisplay(journal.display);
};

// A display changed while signed in is the account's too.
keepDisplayWith((display) => {
  if (getSession().account) writeAccount({ kind: "display", display });
});

/* ===== Opening, refreshing, closing ======================================================= */

let booted = false;

/**
 * The page opens: a copy is refreshed from the API (a session that ran out says so), a return from
 * Google opens its session, and what waited in the outbox goes.
 */
function boot() {
  if (booted || !accounts || typeof window === "undefined") return;
  booted = true;
  window.addEventListener("online", () => void flush());
  // Another tab wrote to the account's journal, or signed out: the next write here starts from it.
  window.addEventListener("storage", (e) => {
    if (e.key === COPY_KEY) set({ ...read(), notice: getSession().notice }, true);
  });
  const url = new URL(window.location.href);
  if (url.searchParams.has(GOOGLE_MARK)) {
    url.searchParams.delete(GOOGLE_MARK);
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
    void accounts.current().then(({ account }) => account && opened(account), noop);
    return;
  }
  const account = getSession().account;
  // A merge that failed (the API asleep) is tried again on the next page.
  if (account) void (worthMerging(getDevice()) ? opened(account, true) : refresh());
}

const noop = () => {};

let turn: Promise<unknown> = Promise.resolve();

/**
 * Reading the account's journal and sending the outbox take turns. A write sent while the journal
 * is on its way may be missing from the answer, and is out of the outbox when it comes: the page
 * would lose it, and the next write would take it from the account. Never awaited from a turn.
 */
function inTurn<T>(task: () => Promise<T>): Promise<T> {
  const mine = turn.then(task);
  turn = mine.catch(noop);
  return mine;
}

/** A journal the API answered, with what it hasn't taken yet: all that waits in the outbox. */
const withWaiting = (journal: JournalData, account: string): JournalData =>
  pending()
    .filter((w) => w.account === account)
    .reduce((j, w) => applyJournalOp(j, w.op), journal);

/** The account and its journal read again from the API; a session that ran out ends here. */
export async function refresh(): Promise<void> {
  await inTurn(readAgain);
  await flush();
}

async function readAgain(): Promise<void> {
  if (!accounts) return;
  try {
    const { account } = await accounts.current();
    if (!account) return expire();
    const journal = withWaiting(await accounts.journal(), account.id);
    const now = getSession();
    if (!now.account) return;
    keepCopy(account, journal);
    set({ ...now, account, journal }, true);
    showAccountDisplay(journal);
  } catch (e) {
    if (e instanceof SignedOut) expire();
    // The API asleep or the device offline: the copy holds, the next page asks again.
  }
}

/** The session ran out: the copy goes, the reader is sent to sign in. */
function expire() {
  keepCopy(undefined, undefined);
  set({ expired: true }, true);
}

/** The reader has seen that the session ran out — the sign-in page said it. */
export function clearExpired() {
  if (getSession().expired) set({ ...getSession(), expired: false });
}

/** A device's journal holds something of its own: a stamp, a line of the list, a choice, a preference. */
function worthMerging(device: JournalData): boolean {
  return (
    hasContent(device) ||
    device.basket.length > 0 ||
    Object.keys(device.choices).length > 0 ||
    device.seenLabels.length > 0 ||
    prefsSaid(device)
  );
}

/**
 * A session opened — a sign-in, a confirmation, a new password, Google: the device's journal joins
 * the account's (on the server, once: a merge id kept until it succeeds), the banner says what
 * came, the device keeps nothing of its own any more. A merge that fails waits (`again`: a page
 * trying it once more, which greets nobody).
 */
export async function opened(account: Account, again = false): Promise<void> {
  await inTurn(() => openWith(account, again));
  await flush();
}

async function openWith(account: Account, again: boolean): Promise<void> {
  if (!accounts) return;
  const device = getDevice();
  let journal: JournalData | undefined;
  let notice: Notice | undefined = again ? undefined : { kind: "welcome", name: account.name };
  try {
    if (worthMerging(device)) {
      const before = new Set(labelsOf(await accounts.journal()));
      const mergeId = load<string>(MERGE_KEY) ?? newOperationId();
      save(MERGE_KEY, mergeId);
      const result = await accounts.merge({ ...device, display: readDisplayPrefs() }, mergeId);
      save(MERGE_KEY, undefined);
      journal = result.journal;
      const report: MergeReport = {
        ...result.report,
        labels: labelsOf(journal).filter((id) => !before.has(id)).length,
      };
      if (report.stamps || report.lines || report.labels)
        notice = { kind: "merged", name: account.name, ...report };
    } else journal = await accounts.journal();
    resetDevice();
    // What still waits for this account is shown on what the API answered; `flush` sends it.
    journal = withWaiting(journal, account.id);
  } catch (e) {
    if (e instanceof SignedOut) return expire();
    // The merge waits: the device keeps its journal, the next page loaded merges it. The account's is shown
    // meanwhile, never an empty one: the next line of the list would replace the account's.
    journal = getSession().journal;
    if (!isUnreachable(e))
      journal = await accounts.journal().then(
        (answered) => withWaiting(answered, account.id),
        () => getSession().journal,
      );
    if (!again && worthMerging(device)) notice = { kind: "waiting", name: account.name };
  }
  keepCopy(account, journal);
  set({ account, journal, notice, expired: false }, true);
  if (journal) showAccountDisplay(journal);
}

/** The account changed — a name, a photo, an address: the copy follows. */
export function changed(account: Account) {
  const now = getSession();
  keepCopy(account, now.journal);
  set({ ...now, account });
}

/** Whether signing out would lose writes, or a device's journal, the account hasn't taken: the reader is asked first. */
export async function outboxLeft(): Promise<boolean> {
  await flush();
  return pending().length > 0 || worthMerging(getDevice());
}

/** Signing out: the copy and the outbox go, the device starts an empty journal, its display kept. */
export async function signOut(): Promise<void> {
  await accounts?.signOut();
  keepCopy(undefined, undefined);
  save(OUTBOX_KEY, undefined);
  save(MERGE_KEY, undefined);
  resetDevice();
  set({ notice: { kind: "signedOut" }, expired: false }, true);
}

/** The account deleted: the device keeps a copy of its journal, or nothing — the reader's choice. */
export function deleted(keep: boolean) {
  const journal = getSession().journal ?? getDevice();
  keepCopy(undefined, undefined);
  save(OUTBOX_KEY, undefined);
  save(MERGE_KEY, undefined);
  resetDevice(keep ? journal : undefined);
  set({ notice: { kind: "deleted" }, expired: false }, true);
}

export function dismissNotice() {
  const now = getSession();
  if (now.notice) set({ ...now, notice: undefined });
}

/* ===== Writing ============================================================================ */

const pending = () => load<Waiting[]>(OUTBOX_KEY) ?? [];

/**
 * One write to the account's journal: shown at once, sent to the API; kept in the outbox when the
 * API can't be reached, rolled back when it refuses.
 */
export function writeAccount(op: JournalOp): void {
  const now = getSession();
  if (!now.account || !now.journal || !accounts) return;
  const journal = applyJournalOp(now.journal, op);
  if (journal === now.journal) return;
  keepCopy(now.account, journal);
  set({ ...now, journal });
  // Into the outbox first, out once the API took it: a page left while the write is on its way
  // (a link followed at once) leaves it there for the next page, which sends it with its id.
  const waiting: Waiting = { op, id: newOperationId(), account: now.account.id };
  save(OUTBOX_KEY, [...pending(), waiting]);
  void flush();
}

/** Sends one write; false when the API couldn't take it, or the session ended: it waits. */
async function deliver(waiting: Waiting): Promise<boolean> {
  try {
    await accounts!.write(waiting.op, waiting.id);
    return true;
  } catch (e) {
    if (isUnreachable(e)) return false;
    if (e instanceof SignedOut) {
      // The next sign-in to this account sends it, and what waits behind it.
      expire();
      return false;
    }
    if (e instanceof Refused) {
      set({ ...getSession(), notice: { kind: "refused" } });
      void refresh();
    }
    return true;
  }
}

let flushing: Promise<void> | undefined;

/** Sends what waits in the outbox, in its order and in its turn, until the API can't be reached again. */
function flush(): Promise<void> {
  flushing ??= inTurn(async () => {
    const account = getSession().account?.id;
    for (;;) {
      const [first] = pending();
      if (!first || !account) break;
      // A write of another account (one signed out meanwhile) is never sent to this one.
      if (first.account === account && !(await deliver(first))) break;
      const rest = pending().filter((w) => w.id !== first.id);
      save(OUTBOX_KEY, rest.length ? rest : undefined);
    }
  }).finally(() => (flushing = undefined));
  return flushing;
}
