import { execFile, spawn, type ChildProcess } from "node:child_process";
import { join } from "node:path";
import { promisify } from "node:util";

/*
 * `pnpm test:site`'s API (M06, « Previews and the local API »): the API started from the
 * repository, on the SQL engine's container, with its outbox — the journeys sign up, follow the
 * emails' links from `GET /dev/outbox`, sign in and out against it. The site is built with its
 * origin (`VITE_API_ORIGIN`) and served on `localhost` too: the same site, so the session's cookie
 * (`SameSite=Strict`) goes. Vitest's global setup: started once, stopped after the last test.
 *
 * `SITE_API=external` uses an API already running at `API_ORIGIN` (its site origin `SITE_ORIGIN`),
 * started by hand — `aspire run` with `Accounts__SiteOrigin` set, say.
 */

const run = promisify(execFile);

/** Where the API listens, and the site it serves (`Accounts:SiteOrigin`): both on `localhost`. */
export const API_PORT = Number(process.env.API_PORT ?? 5180);
export const SITE_PORT = Number(process.env.SITE_PORT ?? 4180);
export const API_ORIGIN = `http://localhost:${API_PORT}`;
export const SITE_ORIGIN = `http://localhost:${SITE_PORT}`;

const ROOT = join(import.meta.dirname, "../../..");
const SQL_IMAGE = "mcr.microsoft.com/mssql/server:2025-latest";
// A throwaway container's own password, never a secret: it lives as long as the run.
const SQL_PASSWORD = "Local-only-test-1!";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Waits until `ready` answers true, or fails after `ms`. */
async function until(what: string, ready: () => Promise<boolean>, ms: number) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (await ready().catch(() => false)) return;
    await sleep(1_000);
  }
  throw new Error(`${what} wasn't ready after ${ms / 1000} s.`);
}

/** A .NET project run from the repository, in Release, its output kept for when it fails. */
function dotnet(
  project: string,
  env: Record<string, string>,
): { child: ChildProcess; log: string[] } {
  const log: string[] = [];
  const child = spawn(
    "dotnet",
    ["run", "--project", join(ROOT, "src", project), "-c", "Release", "--no-launch-profile"],
    { cwd: ROOT, env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "pipe"] },
  );
  for (const stream of [child.stdout, child.stderr]) stream?.on("data", (d) => log.push(String(d)));
  return { child, log };
}

let container: string | undefined;
let api: ChildProcess | undefined;

export async function setup() {
  if (process.env.SITE_API === "external") return;
  // The SQL engine: a container of its own, on a free port.
  const { stdout } = await run("docker", [
    "run",
    "-d",
    "--rm",
    "-e",
    "ACCEPT_EULA=Y",
    "-e",
    `MSSQL_SA_PASSWORD=${SQL_PASSWORD}`,
    "-p",
    "127.0.0.1::1433",
    SQL_IMAGE,
  ]);
  container = stdout.trim();
  const port = (await run("docker", ["port", container, "1433/tcp"])).stdout
    .trim()
    .split(":")
    .pop();
  const database = `Server=127.0.0.1,${port};Database=atlasdb;User Id=sa;Password=${SQL_PASSWORD};TrustServerCertificate=true`;
  await until(
    "The SQL engine",
    async () => (await run("docker", ["logs", container!])).stdout.includes("Recovery is complete"),
    120_000,
  );
  const env = {
    ConnectionStrings__atlasdb: database,
    DOTNET_ENVIRONMENT: "Development",
    ASPNETCORE_ENVIRONMENT: "Development",
  };
  // The migrations, once — the engine may still refuse its first logins: tried again.
  await until(
    "The migrations",
    () =>
      new Promise((done) => {
        const { child, log } = dotnet("AtlasGourmand.MigrationService", env);
        child.on("exit", (code) => {
          if (code !== 0) console.warn(log.join(""));
          done(code === 0);
        });
      }),
    300_000,
  );
  // The API, its emails kept in the outbox, its limits out of the journeys' way.
  const started = dotnet("AtlasGourmand.Api", {
    ...env,
    ASPNETCORE_URLS: API_ORIGIN,
    Accounts__SiteOrigin: SITE_ORIGIN,
    RateLimits__SignInPerMinute: "1000",
    RateLimits__SignUpPerHour: "1000",
    RateLimits__MailPerHour: "1000",
    RateLimits__MailPerAddressPerHour: "1000",
    RateLimits__WakePerMinute: "1000",
    RateLimits__ReaderPerMinute: "10000",
  });
  api = started.child;
  try {
    await until("The API", async () => (await fetch(`${API_ORIGIN}/health`)).ok, 300_000);
  } catch (e) {
    console.warn(started.log.join(""));
    throw e;
  }
}

export async function teardown() {
  api?.kill();
  if (container) await run("docker", ["rm", "-f", container]).catch(() => undefined);
}

/** A message the API kept instead of sending it (`GET /dev/outbox`). */
export interface Mail {
  to: string;
  kind: string;
  link?: string | null;
}

/** Every message the API kept, oldest first. */
export async function outbox(): Promise<Mail[]> {
  return (await (await fetch(`${API_ORIGIN}/dev/outbox`)).json()) as Mail[];
}
