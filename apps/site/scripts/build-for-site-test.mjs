import { spawnSync } from "node:child_process";

/*
 * `pnpm test:site`'s build: the site built with the local API's origin (`test/api.ts`), so its
 * account's pages and its content security policy call it. An environment variable outranks
 * `.env.production`; `VITE_API_ORIGIN` already set (CI's, or by hand) is kept.
 */
const origin = process.env.VITE_API_ORIGIN ?? `http://localhost:${process.env.API_PORT ?? 5180}`;
// Run by `pnpm test:site`, which puts the package's binaries on the PATH.
const { status, error } = spawnSync("react-router", ["build"], {
  stdio: "inherit",
  shell: process.platform === "win32",
  env: { ...process.env, VITE_API_ORIGIN: origin },
});
if (error) throw error;
process.exit(status ?? 1);
