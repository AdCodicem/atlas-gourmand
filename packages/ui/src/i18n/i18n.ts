import { createInstance, type i18n as I18n, type InitOptions } from "i18next";
import { useContext } from "react";
import { I18nContext, useTranslation } from "react-i18next";
import type frCore from "./locales/fr/core.json";
import type frExplore from "./locales/fr/explore.json";
import type frMap from "./locales/fr/map.json";
import type frRecipe from "./locales/fr/recipe.json";
import type frStamps from "./locales/fr/stamps.json";
import { grammarOf, type Grammar } from "./grammar";
import { PSEUDO } from "./pseudo";

/*
 * One file per category of components (`core`, `explore`, `map`, `recipe`, `stamps`), each keyed
 * by component (`basketButton.label`), all in the one `ui` namespace.
 *
 * The design system's own words, in the `ui` namespace of the app's i18next instance.
 *
 * The app hands its instance down with react-i18next's `I18nextProvider`, as it hands its router
 * link down with `LinkProvider`; the components add their namespace to it the first time they
 * render. Without a provider they bring their own instance, in French — a component dropped on a
 * page with no i18n set up still speaks the journal's language.
 *
 * The catalogs themselves are not imported here, so that no component brings them into an app's
 * bundle: the app hands them over — all of them by importing `@atlas-gourmand/ui/catalogs` (the
 * mockup, the tests), or the page's language only with `registerUiCatalogs` (the site, which
 * delivers each page's words with its HTML).
 */

/** The languages the journal is written in. French is the reference: every other one follows it. */
export const LANGS = ["fr", "en"] as const;
export type Lang = (typeof LANGS)[number];

/** A language an instance may run in: a real one, or the pseudo-locale (French, mirrored). */
export type Locale = Lang | typeof PSEUDO;

/** The namespace the design system's strings live in. */
export const UI_NS = "ui";

/** The French catalog is the reference: its shape types every key. */
export type UiCatalog = typeof frCore &
  typeof frExplore &
  typeof frMap &
  typeof frRecipe &
  typeof frStamps;

/** The catalogs the app has handed over, by locale. */
const registry = new Map<Locale, UiCatalog>();

/**
 * Hands the design system its words, for one locale or several — what every instance then gets
 * (`addUiResources`), the French fallback and the pure logic (`uiT`) included. Importing
 * `@atlas-gourmand/ui/catalogs` hands over all of them; a site that delivers each page's words with
 * its HTML hands over the page's language only.
 */
export function registerUiCatalogs(catalogs: Partial<Record<Locale, UiCatalog>>): void {
  for (const [lng, catalog] of Object.entries(catalogs))
    if (catalog) registry.set(lng as Locale, catalog);
}

/** The real language behind a locale: the pseudo-locale is French. */
export function langOf(locale: string | undefined): Lang {
  const base = (locale ?? "fr").toLowerCase().split("-")[0];
  return (LANGS as readonly string[]).includes(base) ? (base as Lang) : "fr";
}

/**
 * The options every instance of the site runs with: resources bundled, so `init` is synchronous
 * (a server render and the hydration read the same strings, no Suspense); French behind every
 * other language; React escapes, so i18next doesn't.
 */
export const BASE_OPTIONS: InitOptions = {
  fallbackLng: "fr",
  initAsync: false,
  interpolation: { escapeValue: false },
  returnNull: false,
  react: { useSuspense: false },
};

/** Instances already settled to two plural forms. */
const settled = new WeakSet<I18n>();

/**
 * The catalogs write two plural forms, `_one` and `_other`, never `_many`: an instance is made to
 * read `_other` where CLDR's French says « many » (a million, 1.5 × 10⁶…) — i18next would otherwise
 * look for a `_many` key that doesn't exist and print the key itself.
 */
function settlePlurals(i18n: I18n): void {
  const resolver = i18n.services?.pluralResolver as
    { getSuffix: (code: string, count: number, options?: object) => string } | undefined;
  if (!resolver || settled.has(i18n)) return;
  const getSuffix = resolver.getSuffix.bind(resolver);
  resolver.getSuffix = (code, count, options) =>
    getSuffix(code, count, options).replace(/many$/, "other");
  settled.add(i18n);
}

/**
 * Adds the design system's catalogs handed over so far (`registerUiCatalogs`) to an instance —
 * once each; the app's own namespaces untouched — and settles its plurals to `_one`/`_other`.
 */
export function addUiResources(i18n: I18n): I18n {
  for (const [lng, catalog] of registry)
    if (!i18n.hasResourceBundle(lng, UI_NS)) i18n.addResourceBundle(lng, UI_NS, catalog);
  settlePlurals(i18n);
  return i18n;
}

/** A fresh instance with the design system's catalogs, in the given locale. */
export function createUiI18n(lng: Locale = "fr", options: InitOptions = {}): I18n {
  const i18n = createInstance({ ...BASE_OPTIONS, ...options, lng, ns: [UI_NS], defaultNS: UI_NS });
  i18n.init();
  return addUiResources(i18n);
}

/** The instance a component falls back to when no provider hands one down. */
let fallback: I18n | undefined;
const fallbackI18n = () => (fallback ??= createUiI18n("fr"));

// ---- Keys --------------------------------------------------------------------------------------

type PluralSuffix = "_zero" | "_one" | "_two" | "_few" | "_many" | "_other";
type StripPlural<K extends string> = K extends `${infer B}${PluralSuffix}` ? B : K;
type Paths<T, P extends string = ""> = {
  [K in keyof T & string]: T[K] extends string ? StripPlural<`${P}${K}`> : Paths<T[K], `${P}${K}.`>;
}[keyof T & string];

/** A key of the design system's catalog: `"peek.seeSheet"`, `"basket.lines"` (plural forms folded). */
export type UiKey = Paths<UiCatalog>;

/** The design system's `t`: only its own keys, interpolation values as i18next takes them. */
export type UiT = (key: UiKey, options?: Record<string, unknown>) => string;

/** One instance per locale for the pure logic, made once — it has no React tree to read one from. */
const pureInstances = new Map<Locale, I18n>();

/**
 * The design system's `t` in a locale, for the pure logic (`aisleLabel`, `formatConversion`…): a
 * function that runs outside React takes the reader's locale (or its `Grammar`, whose `locale` says
 * it) and reads its words here, from the same catalogs the components read — the pseudo-locale
 * included, so nothing a page shows escapes it.
 */
export function uiT(locale: Locale = "fr"): UiT {
  let i18n = pureInstances.get(locale);
  if (!i18n) pureInstances.set(locale, (i18n = createUiI18n(locale)));
  // A locale handed over after the instance was made joins it now.
  addUiResources(i18n);
  return i18n.t.bind(i18n) as unknown as UiT;
}

/** The instance a component speaks through — the app's, or the French fallback. */
export function useUiI18n(): I18n {
  const i18n = useContext(I18nContext)?.i18n ?? fallbackI18n();
  addUiResources(i18n);
  return i18n;
}

/** The locale an instance runs in — a language or the pseudo-locale; French for anything else. */
export function localeOf(i18n: I18n): Locale {
  const lng = i18n.language ?? "fr";
  return lng === PSEUDO ? PSEUDO : langOf(lng);
}

/**
 * A component's words: `t` over the `ui` namespace, the language it is reading in, the locale (the
 * pseudo-locale included) and that locale's grammar — what the quantities, the number and date
 * formats (`grammar.intl`) and the pure logic it calls follow.
 */
export function useUiTranslation(): {
  t: UiT;
  lang: Lang;
  locale: Locale;
  grammar: Grammar;
  i18n: I18n;
} {
  const i18n = useUiI18n();
  const { t } = useTranslation(UI_NS, { i18n });
  const locale = localeOf(i18n);
  return { t: t as unknown as UiT, lang: langOf(locale), locale, grammar: grammarOf(locale), i18n };
}
