import { createInstance, type i18n as I18n, type InitOptions } from "i18next";
import { useContext } from "react";
import { I18nContext, useTranslation } from "react-i18next";
import frCore from "./locales/fr/core.json";
import frExplore from "./locales/fr/explore.json";
import frMap from "./locales/fr/map.json";
import frRecipe from "./locales/fr/recipe.json";
import frStamps from "./locales/fr/stamps.json";
import enCore from "./locales/en/core.json";
import enExplore from "./locales/en/explore.json";
import enMap from "./locales/en/map.json";
import enRecipe from "./locales/en/recipe.json";
import enStamps from "./locales/en/stamps.json";
import { pseudoDeep, PSEUDO } from "./pseudo";

/*
 * One file per category of components (`core`, `explore`, `map`, `recipe`, `stamps`), each keyed
 * by component (`basketButton.label`), all in the one `ui` namespace.
 */
const fr = { ...frCore, ...frExplore, ...frMap, ...frRecipe, ...frStamps };
const en = { ...enCore, ...enExplore, ...enMap, ...enRecipe, ...enStamps };

/*
 * The design system's own words, in the `ui` namespace of the app's i18next instance.
 *
 * The app hands its instance down with react-i18next's `I18nextProvider`, as it hands its router
 * link down with `LinkProvider`; the components add their namespace to it the first time they
 * render. Without a provider they bring their own instance, in French — a component dropped on a
 * page with no i18n set up still speaks the journal's language.
 */

/** The languages the journal is written in. French is the reference: every other one follows it. */
export const LANGS = ["fr", "en"] as const;
export type Lang = (typeof LANGS)[number];

/** A language an instance may run in: a real one, or the pseudo-locale (French, mirrored). */
export type Locale = Lang | typeof PSEUDO;

/** The namespace the design system's strings live in. */
export const UI_NS = "ui";

/** The French catalog is the reference: its shape types every key. */
export type UiCatalog = typeof fr;

/** Every catalog of the design system, by language — the pseudo-locale is derived from French. */
export const uiResources: Record<Locale, UiCatalog> = {
  fr,
  en: en satisfies UiCatalog,
  [PSEUDO]: pseudoDeep(fr),
};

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

/** Adds the design system's catalogs to an instance — once; the app's own namespaces untouched. */
export function addUiResources(i18n: I18n): I18n {
  for (const [lng, catalog] of Object.entries(uiResources))
    if (!i18n.hasResourceBundle(lng, UI_NS)) i18n.addResourceBundle(lng, UI_NS, catalog);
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

/** The instance a component speaks through — the app's, or the French fallback. */
export function useUiI18n(): I18n {
  const i18n = useContext(I18nContext)?.i18n ?? fallbackI18n();
  addUiResources(i18n);
  return i18n;
}

/**
 * A component's words: `t` over the `ui` namespace, and the language it is reading in — what the
 * grammar (`grammarOf`) and the number formats follow.
 */
export function useUiTranslation(): { t: UiT; lang: Lang; locale: string; i18n: I18n } {
  const i18n = useUiI18n();
  const { t } = useTranslation(UI_NS, { i18n });
  const locale = i18n.resolvedLanguage ?? i18n.language ?? "fr";
  return { t: t as unknown as UiT, lang: langOf(locale), locale, i18n };
}
