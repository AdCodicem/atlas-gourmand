/**
 * The site's languages and the addresses rendered at build time. Kept free of any import of
 * `@atlas-gourmand/ui`: `react-router.config.ts` reads it in Node, where the components' CSS
 * Modules can't load. `paths.test.ts` checks it agrees with the design system's `LANGS`.
 */
export const LANGS = ["fr", "en"] as const;
export type Lang = (typeof LANGS)[number];

/** French is the reference, and the x-default: `/` leads to it. */
export const DEFAULT_LANG: Lang = "fr";

/** The language an address is written in: its first segment, French otherwise. */
export function langOf(pathname: string): Lang {
  const first = pathname.split("/")[1];
  return LANGS.find((lang) => lang === first) ?? DEFAULT_LANG;
}

/** Every address rendered at build time. Grows with each screen the site gains. */
export async function prerenderPaths(): Promise<string[]> {
  return ["/", ...LANGS.map((lang) => `/${lang}/`)];
}
