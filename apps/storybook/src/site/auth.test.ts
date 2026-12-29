import { describe, expect, it } from "vitest";
import { emptyJournal, PASSWORD_MIN, stampJournal } from "@atlas-gourmand/site";
import { ovenWords, plain } from "@atlas-gourmand/site/content";
import { pseudoLocalize } from "@atlas-gourmand/ui";
import { FakeAuth, memoryAuthStore, type AuthState } from "./auth";
import { DEMO_EMAIL, DEMO_PASSWORD, demoAuthState } from "./demoAccount";

const NOW = new Date("2026-11-22T10:00:00Z");
const auth = (state: AuthState = demoAuthState([], {}), now = NOW) =>
  new FakeAuth(memoryAuthStore(state), {
    now: () => now,
    google: { email: DEMO_EMAIL, name: "Lou" },
  });

describe("the fake account service", () => {
  it("opens the demo account, and says nothing of which field was wrong", async () => {
    const a = auth();
    expect(await a.signIn(DEMO_EMAIL, DEMO_PASSWORD)).toMatchObject({ ok: true });
    expect(await a.signIn(DEMO_EMAIL, "wrong")).toEqual({ ok: false, error: "credentials" });
    expect(await a.signIn("nobody@example.com", DEMO_PASSWORD)).toEqual({
      ok: false,
      error: "credentials",
    });
  });

  it("never shows the password", async () => {
    const r = await auth().signIn(DEMO_EMAIL, DEMO_PASSWORD);
    expect(r.ok && r.account).toMatchObject({ hasPassword: true, google: DEMO_EMAIL });
    expect(JSON.stringify(r)).not.toContain(DEMO_PASSWORD);
  });

  it("locks the account for fifteen minutes after five failures", async () => {
    const a = auth();
    for (let k = 0; k < 4; k++) await a.signIn(DEMO_EMAIL, "wrong");
    expect(await a.signIn(DEMO_EMAIL, "wrong")).toEqual({
      ok: false,
      error: "locked",
      retryAfter: 15,
    });
    expect(await a.signIn(DEMO_EMAIL, DEMO_PASSWORD)).toMatchObject({ error: "locked" });
  });

  it("answers a sign-up the same whatever the address, and refuses a short password", async () => {
    const a = auth();
    const fields = { name: "Sam", email: "sam@example.com", password: "x".repeat(12) };
    expect(await a.signUp(fields)).toEqual({ ok: true });
    expect(await a.signUp({ ...fields, email: DEMO_EMAIL })).toEqual({ ok: true });
    expect(await a.signUp({ ...fields, password: "x".repeat(PASSWORD_MIN - 1) })).toEqual({
      ok: false,
      error: "password-short",
    });
  });

  it("opens no session before the address is confirmed, and confirms once", async () => {
    const a = auth();
    const fields = { name: "Sam", email: "sam@example.com", password: "trois-graines" };
    await a.signUp(fields);
    expect(await a.signIn(fields.email, fields.password)).toEqual({
      ok: false,
      error: "unconfirmed",
    });
    const code = a.lastLink("confirm")!;
    expect(await a.confirm(code)).toMatchObject({ ok: true, account: { name: "Sam" } });
    expect(await a.confirm(code)).toEqual({ ok: false, error: "link-expired" });
    expect(await a.signIn(fields.email, fields.password)).toMatchObject({ ok: true });
  });

  it("forgets an account never confirmed after seven days", async () => {
    const state = demoAuthState([], {});
    const a = auth(state);
    await a.signUp({ name: "Sam", email: "sam@example.com", password: "trois-graines" });
    const later = auth(state, new Date("2026-12-05T10:00:00Z"));
    expect(await later.signIn("sam@example.com", "trois-graines")).toEqual({
      ok: false,
      error: "credentials",
    });
  });

  it("ends a session after thirty days", async () => {
    const state = demoAuthState([], {});
    const store = memoryAuthStore(state);
    await new FakeAuth(store, { now: () => new Date("2026-11-01T10:00:00Z") }).signIn(
      DEMO_EMAIL,
      DEMO_PASSWORD,
    );
    const later = new FakeAuth(store, { now: () => new Date("2026-12-05T10:00:00Z") });
    expect(await later.current()).toEqual({ expired: true });
  });

  it("serves a reset link once, to a confirmed address only", async () => {
    const a = auth();
    expect(await a.forgot("nobody@example.com")).toEqual({ ok: true });
    expect(a.lastLink("reset")).toBeUndefined();
    await a.forgot(DEMO_EMAIL);
    const token = a.lastLink("reset")!;
    expect(await a.reset(token, "trois-graines-de-cumin")).toMatchObject({ ok: true });
    expect(await a.reset(token, "encore-une-autre-phrase")).toEqual({
      ok: false,
      error: "link-expired",
    });
  });

  it("keeps the old address in force until the new one is confirmed", async () => {
    const a = auth();
    await a.signIn(DEMO_EMAIL, DEMO_PASSWORD);
    const r = await a.changeEmail("lou@example.org", DEMO_PASSWORD);
    expect(r).toMatchObject({
      ok: true,
      account: { email: DEMO_EMAIL, pendingEmail: "lou@example.org" },
    });
    expect(await a.confirm(a.lastLink("email")!)).toMatchObject({
      account: { email: "lou@example.org" },
    });
  });

  it("asks the current password to change it", async () => {
    const a = auth();
    await a.signIn(DEMO_EMAIL, DEMO_PASSWORD);
    expect(await a.changePassword("wrong", "une-phrase-assez-longue")).toEqual({
      ok: false,
      error: "password-wrong",
    });
    expect(await a.changePassword(DEMO_PASSWORD, "une-phrase-assez-longue")).toMatchObject({
      ok: true,
    });
  });

  it("asks the current password to change the address or delete the account, and counts a wrong one", async () => {
    const a = auth();
    await a.signIn(DEMO_EMAIL, DEMO_PASSWORD);
    expect(await a.changeEmail("lou@example.org", "wrong")).toEqual({
      ok: false,
      error: "password-wrong",
    });
    for (let i = 0; i < 4; i++) await a.remove("wrong");
    // Five wrong passwords in a row lock the account, as five failed sign-ins do.
    expect(await a.signIn(DEMO_EMAIL, DEMO_PASSWORD)).toMatchObject({ error: "locked" });
  });

  it("asks an account without a password, its session too old, to sign in again", async () => {
    const store = memoryAuthStore({ accounts: [] });
    const at = (iso: string) =>
      new FakeAuth(store, {
        now: () => new Date(iso),
        google: { email: "new@example.com", name: "New" },
      });
    const way = at("2026-11-22T10:00:00Z").google();
    if ("run" in way) await way.run();
    expect(
      await at("2026-11-22T10:05:00Z").changeEmail("new@example.org", undefined),
    ).toMatchObject({
      ok: true,
    });
    const late = at("2026-11-22T10:20:00Z");
    const refused = { ok: false, error: "reauthenticate" };
    expect(await late.remove(undefined)).toEqual(refused);
    expect(await late.changePassword(undefined, "une-phrase-assez-longue")).toEqual(refused);
    const link = late.google("/fr/carnet/compte", true);
    expect("run" in link && (await link.run())).toEqual(refused);
  });

  it("never unlinks the last way in", async () => {
    const a = new FakeAuth(memoryAuthStore({ accounts: [] }), {
      now: () => NOW,
      google: { email: "new@example.com", name: "New" },
    });
    const way = a.google();
    expect("run" in way).toBe(true);
    if ("run" in way) expect(await way.run()).toMatchObject({ ok: true });
    expect(await a.unlinkGoogle()).toEqual({ ok: false, error: "last-method" });
  });

  it("merges the device's journal once, whatever the retries", async () => {
    const a = auth({ accounts: [] });
    await a.signUp({ name: "Sam", email: "sam@example.com", password: "trois-graines" });
    await a.confirm(a.lastLink("confirm")!);
    const device = stampJournal(emptyJournal(), "pho-bo", { date: "2026-11-02" });
    const first = await a.merge(device, "merge-1");
    expect(first.report.stamps).toBe(1);
    const again = await a.merge(device, "merge-1");
    expect(again.report.stamps).toBe(0);
    expect(again.journal.cookedTimes).toEqual({ "pho-bo": 1 });
  });

  it("applies a write once, whatever the retries", async () => {
    const a = auth();
    await a.signIn(DEMO_EMAIL, DEMO_PASSWORD);
    const op = { kind: "stamp" as const, recipe: "pho-bo", date: "2026-11-22", again: true };
    const once = await a.write(op, "op-1");
    const twice = await a.write(op, "op-1");
    expect(twice.cookedTimes["pho-bo"]).toBe(once.cookedTimes["pho-bo"]);
  });
});

describe("oven temperatures", () => {
  const step = "Enfourne à [[oven:180]] pendant 20 min.";

  it("are written as the journal writes them, for a conventional oven", () => {
    expect(plain(step)).toBe("Enfourne à 180 °C pendant 20 min.");
  });

  it("are written for the reader's oven", () => {
    expect(ovenWords(step, (c) => `${c - 20} °C, chaleur tournante`)).toBe(
      "Enfourne à 160 °C, chaleur tournante pendant 20 min.",
    );
  });

  it("keep their mark through the pseudo-locale", () => {
    expect(pseudoLocalize(step)).toContain("[[oven:180]]");
  });
});
