import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { emptyJournal, type Account, type JournalData } from "@atlas-gourmand/site";

/*
 * The session against an API that fails, and what the reader must never lose to it (the M06
 * review): a write waits in the outbox until the API takes it, a session ends on a 401 alone, and
 * a device's journal goes to the account whole.
 */

const API = "https://api.example.test";
const ACCOUNT: Account = {
  id: "reader-1",
  name: "Lou",
  email: "lou@example.test",
  since: "2026-12-01",
  hasPassword: true,
};
const ANSWER = { ...ACCOUNT, google: false };
const JOURNAL = { ...emptyJournal(), stamps: [], favorites: [] };

/** What the API answers, by « METHOD /path ». */
let answers: Record<string, () => Response | Promise<Response>>;
let calls: string[];
let items: Map<string, string>;

const json = (status: number, body?: unknown) => () =>
  new Response(body === undefined ? null : JSON.stringify(body), { status });

/** The session's module afresh, on a device that keeps what `stored` says. */
async function open(stored: Record<string, unknown>) {
  items = new Map(Object.entries(stored).map(([k, v]) => [k, JSON.stringify(v)]));
  vi.resetModules();
  return import("./session");
}

const kept = (key: string) => JSON.parse(items.get(key) ?? "null") as unknown;
const COPY = { "atlas-gourmand:account": { account: ACCOUNT, journal: emptyJournal() } };
const favorite = (recipe: string) => ({ kind: "favorite", recipe, kept: true }) as const;
const queued = (recipe: string) => ({
  op: favorite(recipe),
  id: `op-${recipe}`,
  account: "reader-1",
});

beforeEach(() => {
  calls = [];
  answers = {
    "GET /account": json(200, ANSWER),
    "GET /journal": json(200, JOURNAL),
    "POST /journal/merge": json(200, { journal: JOURNAL, stamps: 0, lines: 0 }),
    "POST /auth/sign-out": json(204),
  };
  vi.stubEnv("VITE_API_ORIGIN", API);
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
  });
  vi.stubGlobal("fetch", (url: string, init: RequestInit) => {
    const name = `${init.method} ${url.slice(API.length)}`;
    calls.push(name);
    return Promise.resolve((answers[name] ?? json(204))());
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("a session the API can't confirm", () => {
  it.each([500, 429])(
    "holds through a %i: the copy stays, nobody is signed out",
    async (status) => {
      answers["GET /account"] = json(status);
      const { refresh, getSession } = await open(COPY);
      await refresh();
      expect(getSession()).toMatchObject({ account: ACCOUNT, expired: false });
      expect(kept("atlas-gourmand:account")).toMatchObject({ account: ACCOUNT });
    },
  );

  it("ends on a 401", async () => {
    answers["GET /account"] = json(401);
    const { refresh, getSession } = await open(COPY);
    await refresh();
    expect(getSession()).toMatchObject({ expired: true });
    expect(getSession().account).toBeUndefined();
    expect(kept("atlas-gourmand:account")).toBeNull();
  });
});

describe("a write the API didn't take", () => {
  it.each([500, 429])("waits in the outbox after a %i, and goes with its id", async (status) => {
    answers["PUT /journal/favorites/pho-bo"] = json(status);
    const { writeAccount, refresh, getSession } = await open(COPY);
    writeAccount(favorite("pho-bo"));
    await vi.waitFor(() => expect(calls).toHaveLength(1));
    await refresh();
    expect(kept("atlas-gourmand:outbox")).toHaveLength(1);
    expect(getSession().journal?.favorites).toEqual(["pho-bo"]);
    expect(getSession().notice).toBeUndefined();

    answers["PUT /journal/favorites/pho-bo"] = json(204);
    await refresh();
    expect(kept("atlas-gourmand:outbox")).toBeNull();
  });

  it("is rolled back once refused", async () => {
    answers["PUT /journal/favorites/pho-bo"] = json(400, { code: "journal-invalid" });
    const { writeAccount, getSession } = await open(COPY);
    writeAccount(favorite("pho-bo"));
    await vi.waitFor(() => expect(getSession().journal?.favorites).toEqual([]));
    expect(getSession().notice).toEqual({ kind: "refused" });
    expect(kept("atlas-gourmand:outbox")).toBeNull();
  });

  it("waits for the next sign-in when the session ran out, with those behind it, in order", async () => {
    answers["PUT /journal/favorites/pho-bo"] = json(401);
    const { refresh, opened, getSession } = await open({
      ...COPY,
      "atlas-gourmand:outbox": [queued("pho-bo"), queued("som-tam")],
    });
    await refresh();
    expect(getSession().expired).toBe(true);
    expect(calls).not.toContain("PUT /journal/favorites/som-tam");
    expect(kept("atlas-gourmand:outbox")).toHaveLength(2);

    answers["PUT /journal/favorites/pho-bo"] = json(204);
    calls = [];
    await opened(ACCOUNT);
    expect(calls.filter((c) => c.startsWith("PUT"))).toEqual([
      "PUT /journal/favorites/pho-bo",
      "PUT /journal/favorites/som-tam",
    ]);
    expect(kept("atlas-gourmand:outbox")).toBeNull();
  });
});

describe("the journal read again while a write goes", () => {
  const egg = { ref: "egg", amounts: [{ unit: "", qty: 2 }], notes: [] };
  const checkedOffline = {
    op: { kind: "basket", basket: [egg], checked: ["egg"] },
    id: "op-checked",
    account: "reader-1",
  } as const;

  /** An API that keeps what it takes, its journal read at the call and answered once told to. */
  function slowJournal() {
    let checked: string[] = [];
    let answer = () => {};
    const told = new Promise<void>((resolve) => (answer = resolve));
    answers["PUT /journal/basket"] = () => {
      checked = ["egg"];
      return json(204)();
    };
    answers["GET /journal"] = () => {
      const read = json(200, { ...JOURNAL, basket: [egg], checked });
      return told.then(read);
    };
    return async () => {
      // Time for a write to go and be answered first, if it went.
      await new Promise((resolve) => setTimeout(resolve, 20));
      answer();
    };
  }

  it("keeps a line checked offline, sent by the page that opens", async () => {
    const answer = slowJournal();
    const { refresh, writeAccount, getSession } = await open({
      ...COPY,
      "atlas-gourmand:outbox": [checkedOffline],
    });
    const refreshed = refresh();
    await vi.waitFor(() => expect(calls).toContain("GET /journal"));
    // « Ton carnet » marks its labels seen as it opens: a write, which sends all that waits.
    writeAccount({ kind: "seenLabels", labels: ["first-departure"] });
    await answer();
    await refreshed;
    await vi.waitFor(() => expect(kept("atlas-gourmand:outbox")).toBeNull());
    expect(getSession().journal?.checked).toEqual(["egg"]);
    expect(getSession().journal?.seenLabels).toEqual(["first-departure"]);
    expect(kept("atlas-gourmand:account")).toMatchObject({ journal: { checked: ["egg"] } });
  });

  it.each(["refresh", "opened"] as const)(
    "sends nothing between %s's question and its answer, then what was written meanwhile",
    async (how) => {
      const answer = slowJournal();
      const { refresh, opened, writeAccount, getSession } = await open(COPY);
      const done = how === "refresh" ? refresh() : opened(ACCOUNT);
      await vi.waitFor(() => expect(calls).toContain("GET /journal"));
      writeAccount(favorite("pho-bo"));
      expect(getSession().journal?.favorites).toEqual(["pho-bo"]);
      await answer();
      expect(calls.at(-1)).toBe("GET /journal");
      await done;
      await vi.waitFor(() => expect(kept("atlas-gourmand:outbox")).toBeNull());
      expect(calls.at(-1)).toBe("PUT /journal/favorites/pho-bo");
      expect(calls.filter((c) => c.startsWith("PUT"))).toHaveLength(1);
      expect(getSession().journal?.favorites).toEqual(["pho-bo"]);
    },
  );
});

describe("a device's journal at sign-in", () => {
  const { history } = emptyJournal();
  const own: Array<[string, Partial<JournalData>]> = [
    [
      "a line of the shopping list",
      { basket: [{ ref: "egg", amounts: [{ unit: "", qty: 2 }], notes: [] }] },
    ],
    ["a map explored", { history: { ...history, mapRegion: "2026-12-14" } }],
    ["a conversion", { history: { ...history, conversions: { us: "2026-12-14" } } }],
  ];
  it.each(own)("is merged when it holds only %s", async (_what, part) => {
    const { opened } = await open({ "atlas-gourmand:journal": part });
    await opened(ACCOUNT);
    expect(calls).toContain("POST /journal/merge");
  });

  it("brings nothing when it holds nothing", async () => {
    const { opened } = await open({});
    await opened(ACCOUNT);
    expect(calls).not.toContain("POST /journal/merge");
  });

  it("waits when its merge fails, and the account's is shown, never an empty one", async () => {
    answers["POST /journal/merge"] = json(400, { code: "journal-invalid" });
    const rice = { ref: "rice", amounts: [{ unit: "g", qty: 300 }], notes: [] };
    answers["GET /journal"] = json(200, { ...JOURNAL, basket: [rice] });
    const device = { "atlas-gourmand:journal": { favorites: ["pho-bo"] } };
    const { opened, getSession } = await open(device);
    await opened(ACCOUNT);
    expect(getSession().journal?.basket).toEqual([rice]);
    expect(getSession().notice).toEqual({ kind: "waiting", name: "Lou" });
    expect(kept("atlas-gourmand:journal")).toMatchObject({ favorites: ["pho-bo"] });
    await opened(ACCOUNT, true);
    expect(getSession().notice).toBeUndefined();
  });

  it("stays in force, and keeps what is written, until the API answers the account's", async () => {
    answers["GET /journal"] = json(500);
    const { opened, getSession } = await open({});
    await opened(ACCOUNT);
    expect(getSession()).toMatchObject({ account: ACCOUNT, journal: undefined });
    const { writeJournal } = await import("./journal");
    writeJournal(favorite("pho-bo"));
    expect(calls.some((c) => c.startsWith("PUT"))).toBe(false);
    expect(kept("atlas-gourmand:journal")).toMatchObject({ favorites: ["pho-bo"] });
  });

  it("forgets the merge under way with the journal a sign-out empties", async () => {
    answers["POST /journal/merge"] = json(500);
    const { opened, signOut } = await open({ "atlas-gourmand:journal": { favorites: ["pho-bo"] } });
    await opened(ACCOUNT);
    expect(kept("atlas-gourmand:merge")).not.toBeNull();
    await signOut();
    expect(kept("atlas-gourmand:merge")).toBeNull();
  });

  it("is said to be lost by a sign-out while its merge waits", async () => {
    answers["GET /journal"] = json(500);
    const { opened, outboxLeft } = await open({
      "atlas-gourmand:journal": { favorites: ["pho-bo"] },
    });
    await opened(ACCOUNT);
    expect(await outboxLeft()).toBe(true);
  });
});

describe("the export", () => {
  it.each([401, 500])(
    "fails on a %i, never handing the error over as the journal",
    async (status) => {
      answers["GET /account/export"] = json(status, { title: "No" });
      const { accounts } = await open({});
      await expect(accounts!.exportJournal()).rejects.toThrow();
    },
  );
});
