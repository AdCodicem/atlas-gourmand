import { useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  IconAdjustmentsHorizontal,
  IconCheck,
  IconCloud,
  IconDownload,
  IconId,
  IconLink,
  IconNotebook,
  IconRestore,
  IconShare,
} from "@tabler/icons-react";
import {
  Breadcrumb,
  Button,
  Card,
  Checkbox,
  DEFAULT_DISPLAY,
  FilterChips,
  Link,
  LuggageLabel,
  NativeNameText,
  RecipeCard,
  RecipeMention,
  Section,
  shownNativeName,
  Stamp,
  useUiTranslation,
  type DisplayPrefs,
  type LuggageLabelProps,
} from "@atlas-gourmand/ui";
import { Icon } from "../icons";
import { useHrefOf } from "../frame/Header";
import { useSiteTranslation } from "../i18n";
import { avoidSign, signedTags, tagSign } from "../signs/facetIcons";
import {
  ALLERGENS,
  AVOIDS,
  avoided,
  DEFAULT_PREFS,
  formatStampDate,
  MEASURE_SYSTEMS,
  REGIME_IMPLIES,
  REGIMES,
  SERVINGS_RANGE,
  type Avoid,
  type JournalData,
  type Prefs,
} from "../journal";
import {
  earnedLabels,
  LABEL_FAMILIES,
  type LabelFamily,
  type LabelState,
  type LabelVia,
} from "../labels";
import type { Account } from "../account";
import type { JournalCard, JournalPageData, LabelEntry, LabelPageData } from "../slices/journal";
import { saveLabelImage } from "./shareImage";
import { useMedia } from "./useMedia";
import shared from "./page.module.css";
import a from "./account.module.css";
import s from "./journal.module.css";

/*
 * The journal's pages — « Ton carnet », « Tes préférences », « Tes étiquettes » and a label's public
 * page. Each reads its slice (`journalPageData`, `labelData`) and the reader's journal, which the
 * app reads once hydrated — from the device, or from the account — and hands in with what changes
 * it. What the site doesn't have yet (the shopping lists, the stores, the measures, until M07) is an
 * optional prop: absent, nothing is drawn.
 */

/** Makes a recipe card a favorite's: `{...favoriteOf(id)}` on a `RecipeCard`. */
export type FavoriteOf = (id: string) => { favorite: boolean; onFavorite: () => void };

/* ===== What the journal's pages share ===================================== */

/** Carnet · Préférences · Compte — the journal's three pages, the one open marked. */
export function JournalTabs({
  current,
  account = true,
}: {
  current: "profile" | "preferences" | "account";
  /** « Compte » is a tab — not where there is no account to open */
  account?: boolean;
}) {
  const { t } = useTranslation("account");
  const { lang } = useSiteTranslation();
  const hrefIn = useHrefOf();
  const tabs: Array<{ id: typeof current; label: string; icon: ReactNode }> = [
    { id: "profile", label: t("tabs.journal"), icon: <Icon icon={IconNotebook} size={18} /> },
    {
      id: "preferences",
      label: t("tabs.prefs"),
      icon: <Icon icon={IconAdjustmentsHorizontal} size={18} />,
    },
    ...(account || current === "account"
      ? [
          {
            id: "account" as const,
            label: t("tabs.account"),
            icon: <Icon icon={IconId} size={18} />,
          },
        ]
      : []),
  ];
  return (
    <nav className={s.journalTabs} aria-label={t("tabs.label")}>
      {tabs.map((tab) => (
        <Link
          key={tab.id}
          className={`${s.journalTab}${tab.id === current ? ` ${s.journalTabOn}` : ""}`}
          aria-current={tab.id === current ? "page" : undefined}
          href={hrefIn({ screen: tab.id }, lang)}
        >
          {tab.icon}
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}

/** What `LuggageLabel` takes for a label in a given state. */
export function luggageProps(
  label: LabelEntry,
  state?: LabelState,
): Omit<LuggageLabelProps, "width"> {
  const earned = !!state?.earned;
  return {
    name: label.title,
    shape: label.shape,
    ink: label.ink,
    seed: label.id,
    state: earned ? "earned" : label.secret ? "secret" : "locked",
    condition: earned || label.secret ? undefined : label.cond,
    progress: earned || label.secret ? undefined : state?.progress,
    // The picture's alt stays empty: the label's name is always written beside it.
    ...(earned && label.picture && { image: label.picture, imageAlt: "" }),
  };
}

/** What earned a label, in a few words written by hand: the recipe, the sheets, the store. */
function useVia(
  recipes: readonly JournalCard[],
  storeName?: (id: string) => string,
): (via?: LabelVia) => string | undefined {
  const { t } = useTranslation("labels");
  return (via) => {
    if (!via) return undefined;
    if (via.kind === "recipe") return recipes.find((r) => r.id === via.id)?.title;
    if (via.kind === "sheets") return t("via.sheets", { count: via.count });
    if (via.kind === "store") return storeName?.(via.id);
    return t("via.region");
  };
}

/** A label as the journal shows it: pasted (or its slot), its name, its date and what earned it. */
function LabelFigure({
  label,
  state,
  width,
  via,
}: {
  label: LabelEntry;
  state: LabelState;
  width: number;
  via: (via?: LabelVia) => string | undefined;
}) {
  const { t } = useTranslation("labels");
  const { locale } = useUiTranslation();
  const said = state.earned && via(state.earned.via);
  return (
    <figure className={s.labelFigure}>
      <LuggageLabel {...luggageProps(label, state)} width={width} />
      <figcaption className={s.labelCaption}>
        <span className={s.labelName}>
          {label.secret && !state.earned ? t("secret") : label.title}
        </span>
        {state.earned && (
          <span className={s.labelHand}>
            {t("earnedOn", { date: formatStampDate(state.earned.date, locale) })}
            {said && (
              <>
                <br />
                {said}
              </>
            )}
          </span>
        )}
      </figcaption>
    </figure>
  );
}

/**
 * One choice among several, drawn as a card: a native radio button (the keyboard's arrows go from
 * one to the next), its label covering the whole card so a press anywhere picks it. `extra` sits
 * above that cover — the servings' stepper.
 */
export function ChoiceCard({
  name,
  checked,
  onChange,
  title,
  hint,
  sign,
  card,
  extra,
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  title: string;
  hint?: string;
  /** The notion's sign, before the title — the radio button is then hidden, the card's frame says it */
  sign?: ReactNode;
  /** The regimes' cards: two columns from 768 */
  card?: boolean;
  extra?: ReactNode;
}) {
  const id = useId();
  return (
    <div className={card ? s.prefsCard : s.prefsRadio} data-on={checked || undefined}>
      <input id={id} type="radio" name={name} checked={checked} onChange={onChange} />
      {sign && <span className={s.prefsCardSign}>{sign}</span>}
      <label htmlFor={id} className={s.prefsChoiceLabel}>
        <span className={s.prefsCardTitle}>{title}</span>
        {hint && <span className={s.prefsCardHint}>{hint}</span>}
      </label>
      {extra}
    </div>
  );
}

/* ===== « Ton carnet » ====================================================== */

/** How many favorites and labels the page shows before « Les N favoris ». */
const SHOWN = 3;

export interface ProfileProps {
  data: JournalPageData;
  /** The reader's journal — read once hydrated: the prerendered page shows an empty one */
  journal: JournalData;
  /** The labels' states (`labelStates` over the slice's facts) */
  states: LabelState[];
  /** The account signed in — none: the journal lives on the device */
  account?: Pick<Account, "name" | "photo" | "since">;
  /** Offers to sign in and to create a journal — not where there is no account to open */
  signIn?: boolean;
  /** The recipe cards' bookmark */
  favoriteOf?: FavoriteOf;
  /** The shopping lists checked to the end count among the figures (M07) */
  shopping?: boolean;
  /** A store's name, for a label a store earned */
  storeName?: (id: string) => string;
}

/**
 * « Ton carnet » — the passport's identity page: who keeps it, what the history says (real numbers,
 * counted from the journal), the last labels pasted on the trunk, the stamps, the favorites and the
 * recipes cooked most. Without an account it all works on the device, and a banner says so.
 */
export function Profile({
  data,
  journal,
  states,
  account,
  signIn = true,
  favoriteOf,
  shopping,
  storeName,
}: ProfileProps) {
  const { t } = useTranslation("profile");
  const { t: ts, lang } = useSiteTranslation();
  const signUpWords = ts("journalMenu.signUp");
  const signInWords = ts("journalMenu.signIn");
  const { locale } = useUiTranslation();
  const hrefIn = useHrefOf();
  const href = (route: Parameters<typeof hrefIn>[0]) => hrefIn(route, lang);
  const [allFavorites, setAllFavorites] = useState(false);
  const via = useVia(data.recipes, storeName);

  const recipe = (id: string) => data.recipes.find((r) => r.id === id);
  const journalStamps = journal.cooked.flatMap((c) => {
    const r = recipe(c.id);
    return r ? [{ stamp: c, recipe: r }] : [];
  });
  const countries = new Set(journalStamps.map((e) => e.recipe.countryCode)).size;
  const earned = earnedLabels(states);
  const labelOf = (id: string) => data.labels.find((l) => l.id === id)!;
  const stats: Array<[string, string, string | undefined, string]> = [
    [
      "countries",
      `${countries}`,
      `/ ${data.countries}`,
      t("stats.countries", { count: countries }),
    ],
    [
      "recipes",
      `${journalStamps.length}`,
      undefined,
      t("stats.recipes", { count: journalStamps.length }),
    ],
    [
      "labels",
      `${earned.length}`,
      `/ ${data.labels.length}`,
      t("stats.labels", { count: earned.length }),
    ],
    ...(shopping
      ? [
          [
            "lists",
            `${journal.history.listsDone.length}`,
            undefined,
            t("stats.lists", { count: journal.history.listsDone.length }),
          ] as [string, string, string | undefined, string],
        ]
      : []),
  ];
  const favorites = journal.favorites.flatMap((id) => recipe(id) ?? []);
  const shownFavorites = allFavorites ? favorites : favorites.slice(0, SHOWN);
  const times = (id: string) => journal.cookedTimes[id] ?? 1;
  // The recipes cooked most, then the most recent: what to make again soon.
  const again = [...journalStamps]
    .sort(
      (x, y) => times(y.recipe.id) - times(x.recipe.id) || y.stamp.date.localeCompare(x.stamp.date),
    )
    .slice(0, SHOWN);
  const name = account?.name;

  return (
    // `contenu`: where the skip link leads, should the page run no script.
    <main id="contenu" className={shared.container}>
      {!account && signIn && (
        <div className={shared.accountBanner} data-kind="info" role="note">
          <Icon icon={IconCloud} size={20} />
          <div className={shared.accountBannerBody}>
            <p>{t("pitch")}</p>
            <div className={shared.accountBannerActions}>
              <Link className={shared.linkButton} href={href({ screen: "signup" })}>
                {signUpWords}
              </Link>
              <Link className={shared.linkButtonGhost} href={href({ screen: "signin" })}>
                {signInWords}
              </Link>
            </div>
          </div>
        </div>
      )}
      <header className={s.journalHead}>
        {/* The passport photo, stapled to the page — or its striped placeholder. */}
        <div className={s.passportPhoto}>
          {account?.photo ? (
            <img src={account.photo} alt="" />
          ) : (
            <span className={s.passportPhotoPh} aria-hidden="true">
              {t("head.photo", { name: name ?? "?" })}
            </span>
          )}
          <span className={s.staple} aria-hidden="true" />
          {account && (
            <Link className={s.passportPhotoLink} href={href({ screen: "account" })}>
              {t("head.photoChange")}
            </Link>
          )}
        </div>
        <div className={s.journalHeadText}>
          <h1 className={shared.h1Page}>
            {name ? t("head.titleNamed", { name }) : t("head.title")}
          </h1>
          <span className={s.profileSince}>
            {account
              ? t("head.since", { date: formatStampDate(account.since, locale) })
              : t("head.device")}
          </span>
        </div>
      </header>
      <JournalTabs current="profile" account={signIn || !!account} />

      <div className={s.statGrid}>
        {stats.map(([id, n, of, l]) => (
          <Card key={id} className={s.statTile}>
            <div className={s.statN}>
              {n}
              {of && <span className={s.statOf}> {of}</span>}
            </div>
            <div className={s.statLabel}>{l}</div>
          </Card>
        ))}
      </div>

      <section className={s.journalSection}>
        <div className={s.journalSectionHead}>
          <h2 className={shared.blockTitle}>{t("labels.latest")}</h2>
          <Link className={shared.moreLink} href={href({ screen: "labels" })}>
            {t("labels.all", { n: earned.length, of: data.labels.length })}
          </Link>
        </div>
        {earned.length > 0 ? (
          <Card className={s.labelShelf}>
            {earned.slice(0, SHOWN).map((l) => (
              <LabelFigure key={l.id} label={labelOf(l.id)} state={l} width={170} via={via} />
            ))}
          </Card>
        ) : (
          <p className={s.journalEmpty}>{t("labels.none")}</p>
        )}
      </section>

      <section className={s.journalSection}>
        <h2 className={shared.blockTitle}>{t("passport.title")}</h2>
        {journalStamps.length > 0 ? (
          <Card style={{ backgroundImage: "var(--texture-paper)" }}>
            <ul className={s.stampLog}>
              {journalStamps.map(({ stamp, recipe: r }) => (
                <li key={stamp.id} className={s.stampLogItem}>
                  {/* The stamp a recipe earned grows from the recipe's id, as on its page. */}
                  <Stamp
                    countryCode={r.countryCode}
                    country={r.country}
                    region={r.region}
                    {...r.stamp}
                    readAs={{ country: r.country, region: r.region }}
                    ink={r.ink}
                    shape={r.stampShape}
                    seed={r.id}
                    size={96}
                    tilt={-2}
                    worn="heavy"
                  />
                  <span className={s.stampLogTitle} lang={r.lang}>
                    {r.title}
                  </span>
                  {shownNativeName(r.title, r.native) && (
                    <span className={s.stampLogNative}>
                      <NativeNameText native={r.native!} />
                    </span>
                  )}
                  <span className={s.stampLogDate}>
                    {t("passport.tasted", { date: formatStampDate(stamp.date, locale) })}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        ) : (
          <p className={s.journalEmpty}>{t("passport.empty")}</p>
        )}
      </section>

      <section className={s.journalSection}>
        <div className={s.journalSectionHead}>
          <h2 className={shared.blockTitle}>{t("favorites.title")}</h2>
          {favorites.length > SHOWN && (
            <button
              type="button"
              className={shared.moreLink}
              aria-expanded={allFavorites}
              onClick={() => setAllFavorites((x) => !x)}
            >
              {allFavorites
                ? t("favorites.fewer")
                : t("favorites.all", { count: favorites.length })}
            </button>
          )}
        </div>
        {favorites.length > 0 ? (
          <Section>
            <div className={s.trioGrid}>
              {shownFavorites.map((r) => (
                <RecipeCard
                  key={r.id}
                  {...r}
                  tags={signedTags(r.tags)}
                  seed={r.id}
                  imageNote={r.sketch}
                  cooked={journal.cooked.some((c) => c.id === r.id)}
                  href={href({ screen: "recipe", id: r.id })}
                  {...favoriteOf?.(r.id)}
                />
              ))}
            </div>
          </Section>
        ) : (
          <p className={s.journalEmpty}>{t("favorites.empty")}</p>
        )}
      </section>

      {again.length > 0 && (
        <section className={s.journalSection}>
          <h2 className={shared.blockTitle}>{t("again.title")}</h2>
          <Section>
            <div className={s.trioGrid}>
              {again.map(({ recipe: r }) => (
                <RecipeCard
                  key={r.id}
                  {...r}
                  tags={signedTags(r.tags)}
                  seed={r.id}
                  imageNote={r.sketch}
                  href={href({ screen: "recipe", id: r.id })}
                  meta={
                    <span className={s.cookedTimes}>
                      {t("again.times", { count: times(r.id) })}
                    </span>
                  }
                  {...favoriteOf?.(r.id)}
                />
              ))}
            </div>
          </Section>
        </section>
      )}
    </main>
  );
}

/* ===== « Tes préférences » ================================================= */

/** The accessible display's four settings, in the profile's order — their words are the catalog's. */
const DISPLAY_SETTINGS: Array<{ key: keyof DisplayPrefs; media?: string }> = [
  { key: "highContrast", media: "(prefers-contrast: more)" },
  { key: "plainPaper", media: "(prefers-contrast: more)" },
  { key: "reducedMotion", media: "(prefers-reduced-motion: reduce)" },
  { key: "readableHand" },
];

const OVENS = ["fan", "conventional"] as const;
const HEMISPHERES = ["north", "south"] as const;

/** The page's sections, in order — the anchors' row leads to each. */
const SECTIONS = ["food", "allergy", "kitchen", "shop", "units", "display"] as const;

/** The words a « sans » is summed up by — garlic and onion are two. */
type SummaryWord = Exclude<Avoid, "no-alliums"> | "garlic" | "onion";
const SUMMARY_WORDS = Object.fromEntries(
  AVOIDS.map((x) => [x, x === "no-alliums" ? ["garlic", "onion"] : [x]]),
) as Record<Avoid, SummaryWord[]>;

/** A store the shopping list may open in, as « Tes préférences » offers it. */
export interface PrefsStore {
  id: string;
  name: string;
  note: string;
}

export interface PreferencesProps {
  /** Saved on the account — otherwise on this device */
  signedIn: boolean;
  /** « Compte » is a tab — not where there is no account to open */
  account?: boolean;
  prefs: Prefs;
  onPrefs: (prefs: Prefs) => void;
  display: DisplayPrefs;
  onDisplay: (prefs: DisplayPrefs) => void;
  /** The stores the shopping list may open in — none, no such section (M07) */
  stores?: readonly PrefsStore[];
  /** Offers the measures the converter reads first (M07) */
  measures?: boolean;
}

/**
 * « Tes préférences » — said once, followed everywhere: the regime and what the reader avoids
 * besides (cumulative, what the regime already leaves out ticked and locked « compris »), the
 * allergies (stronger: said in red on a recipe, left out of the search), the servings and the oven,
 * the store, the measures and the hemisphere, the display. Every setting is saved as it is touched;
 * nothing to submit, and no vermilion button on the page.
 */
export function Preferences({
  signedIn,
  account = true,
  prefs,
  onPrefs,
  display,
  onDisplay,
  stores,
  measures,
}: PreferencesProps) {
  const { t } = useTranslation("profile");
  const { grammar } = useUiTranslation();
  const set = (change: Partial<Prefs>) => onPrefs({ ...prefs, ...change });
  const implied = REGIME_IMPLIES[prefs.regime];
  const out = avoided(prefs);
  const summary =
    out.length === 0
      ? t("prefs.summary.none")
      : t("prefs.summary.some", {
          list: grammar.norList(
            out.flatMap((x) => SUMMARY_WORDS[x].map((w) => t(`prefs.words.${w}`))),
          ),
        });
  const toggle = <T extends string>(xs: readonly T[], x: T) =>
    xs.includes(x) ? xs.filter((y) => y !== x) : [...xs, x];
  // What the system already asks for: the box shows it ticked, and can't untick it.
  const systemContrast = useMedia("(prefers-contrast: more)");
  const systemMotion = useMedia("(prefers-reduced-motion: reduce)");
  const bySystem = (media?: string) =>
    media === "(prefers-contrast: more)"
      ? systemContrast
      : media === "(prefers-reduced-motion: reduce)"
        ? systemMotion
        : false;
  const sections = SECTIONS.filter((id) => id !== "shop" || stores?.length);
  const servings = prefs.servings;
  const servingsStepper = servings !== null && (
    <div className={s.stepper}>
      <button
        type="button"
        aria-label={t("prefs.servings.fewer")}
        disabled={servings <= SERVINGS_RANGE.min}
        onClick={() => set({ servings: servings - 1 })}
      >
        −
      </button>
      <output aria-live="polite">{t("prefs.servings.count", { count: servings })}</output>
      <button
        type="button"
        aria-label={t("prefs.servings.more")}
        disabled={servings >= SERVINGS_RANGE.max}
        onClick={() => set({ servings: servings + 1 })}
      >
        +
      </button>
    </div>
  );

  return (
    // `contenu`: where the skip link leads, should the page run no script.
    <main id="contenu" className={shared.container}>
      <header className={s.prefsHead}>
        <div>
          <h1 className={shared.h1Page}>{t("prefs.title")}</h1>
          <p className={shared.lead}>{t("prefs.lede")}</p>
        </div>
        <span className={s.savedNote}>
          <Icon icon={IconCheck} size={16} />
          {signedIn ? t("prefs.saved") : t("prefs.savedDevice")}
        </span>
      </header>
      <JournalTabs current="preferences" account={account} />
      <nav className={s.prefsAnchors} aria-label={t("prefs.anchors.label")}>
        {sections.map((id) => (
          <a key={id} className={s.prefsAnchor} href={`#prefs-${id}`}>
            {t(`prefs.anchors.${id}`)}
          </a>
        ))}
      </nav>

      <PrefsSection
        id="food"
        title={t("prefs.food.title")}
        why={t("prefs.food.why")}
        isDefault={prefs.regime === DEFAULT_PREFS.regime && prefs.avoid.length === 0}
        onReset={() => set({ regime: DEFAULT_PREFS.regime, avoid: DEFAULT_PREFS.avoid })}
      >
        <fieldset className={s.prefsSet}>
          <legend className={s.prefsLegend}>
            {t("prefs.regime.legend")}{" "}
            <span className={s.prefsLegendHint}>· {t("prefs.regime.one")}</span>
          </legend>
          <div className={s.prefsCards}>
            {REGIMES.map((r) => (
              <ChoiceCard
                key={r}
                card
                name="regime"
                checked={prefs.regime === r}
                onChange={() =>
                  set({
                    regime: r,
                    avoid: prefs.avoid.filter((x) => !REGIME_IMPLIES[r].includes(x)),
                  })
                }
                sign={tagSign(`diet:${r}`)}
                title={t(`prefs.regimes.${r}.label`)}
                hint={t(`prefs.regimes.${r}.hint`)}
              />
            ))}
          </div>
        </fieldset>
        <fieldset className={s.prefsSet}>
          <legend className={s.prefsLegend}>
            {t("prefs.avoid.legend")}{" "}
            <span className={s.prefsLegendHint}>· {t("prefs.avoid.many")}</span>
          </legend>
          <div className={s.prefsChips}>
            {AVOIDS.map((x) => {
              const locked = implied.includes(x);
              const on = locked || prefs.avoid.includes(x);
              return (
                // Pressed: avoided — red, the sign struck through; otherwise eaten — green, the sign whole.
                <button
                  key={x}
                  type="button"
                  className={s.prefsChip}
                  data-state={locked ? "implied" : on ? "without" : "with"}
                  aria-pressed={on}
                  disabled={locked}
                  onClick={() => set({ avoid: toggle(prefs.avoid, x) })}
                >
                  <span className={s.prefsChipSign}>{avoidSign(`diet:${x}`, on)}</span>
                  {t(`prefs.avoids.${x}`)}
                  {locked && <span className={s.prefsIncluded}>{t("prefs.avoid.included")}</span>}
                </button>
              );
            })}
          </div>
        </fieldset>
        <p className={s.prefsSummary} role="status">
          {summary}
        </p>
        <p className={s.prefsNote}>{t("prefs.avoid.includedNote")}</p>
      </PrefsSection>

      <PrefsSection
        id="allergy"
        title={t("prefs.allergy.title")}
        why={t("prefs.allergy.why")}
        isDefault={prefs.allergies.length === 0}
        onReset={() => set({ allergies: DEFAULT_PREFS.allergies })}
      >
        <fieldset className={s.prefsSet}>
          <legend className={shared.srOnly}>{t("prefs.allergy.label")}</legend>
          <div className={s.prefsChips}>
            {ALLERGENS.map((x) => {
              const on = prefs.allergies.includes(x);
              return (
                <button
                  key={x}
                  type="button"
                  className={s.prefsChip}
                  data-state={on ? "without" : "with"}
                  aria-pressed={on}
                  onClick={() => set({ allergies: toggle(prefs.allergies, x) })}
                >
                  <span className={s.prefsChipSign}>{avoidSign(`diet:${x}`, on)}</span>
                  {t(`prefs.allergens.${x}`)}
                </button>
              );
            })}
          </div>
        </fieldset>
        <p className={s.prefsNote}>{t("prefs.allergy.note")}</p>
      </PrefsSection>

      <PrefsSection
        id="kitchen"
        title={t("prefs.kitchen.title")}
        why={t("prefs.kitchen.why")}
        isDefault={prefs.servings === DEFAULT_PREFS.servings && prefs.oven === DEFAULT_PREFS.oven}
        onReset={() => set({ servings: DEFAULT_PREFS.servings, oven: DEFAULT_PREFS.oven })}
      >
        <fieldset className={s.prefsSet}>
          <legend className={s.prefsLegend}>{t("prefs.servings.legend")}</legend>
          <div className={s.prefsRadios}>
            <ChoiceCard
              name="servings"
              checked={servings === null}
              onChange={() => set({ servings: null })}
              title={t("prefs.servings.recipe")}
              hint={t("prefs.servings.recipeHint")}
            />
            <ChoiceCard
              name="servings"
              checked={servings !== null}
              onChange={() => set({ servings: servings ?? 2 })}
              title={t("prefs.servings.mine")}
              hint={t("prefs.servings.mineHint")}
              extra={servingsStepper}
            />
          </div>
        </fieldset>
        <fieldset className={s.prefsSet}>
          <legend className={s.prefsLegend}>{t("prefs.oven.legend")}</legend>
          <div className={s.prefsRadios}>
            {OVENS.map((o) => (
              <ChoiceCard
                key={o}
                name="oven"
                checked={prefs.oven === o}
                onChange={() => set({ oven: o })}
                title={t(`prefs.oven.${o}`)}
                hint={t(`prefs.oven.${o}Hint`)}
              />
            ))}
          </div>
        </fieldset>
      </PrefsSection>

      {stores && stores.length > 0 && (
        <PrefsSection
          id="shop"
          title={t("prefs.shop.title")}
          why={t("prefs.shop.why")}
          isDefault={prefs.store === DEFAULT_PREFS.store}
          onReset={() => set({ store: DEFAULT_PREFS.store })}
        >
          <fieldset className={s.prefsSet}>
            <legend className={shared.srOnly}>{t("prefs.shop.legend")}</legend>
            <div className={s.prefsRadios}>
              {stores.map((st) => (
                <ChoiceCard
                  key={st.id}
                  name="store"
                  checked={prefs.store === st.id}
                  onChange={() => set({ store: st.id })}
                  title={st.name}
                  hint={st.note}
                />
              ))}
            </div>
          </fieldset>
        </PrefsSection>
      )}

      <PrefsSection
        id="units"
        title={t("prefs.units.title")}
        why={t("prefs.units.why")}
        isDefault={
          (!measures || prefs.measures.join() === DEFAULT_PREFS.measures.join()) &&
          prefs.hemisphere === DEFAULT_PREFS.hemisphere
        }
        onReset={() =>
          set({ measures: DEFAULT_PREFS.measures, hemisphere: DEFAULT_PREFS.hemisphere })
        }
      >
        {measures && (
          <fieldset className={s.prefsSet}>
            <legend className={s.prefsLegend}>{t("prefs.units.legend")}</legend>
            <div className={s.prefsBoxes}>
              {MEASURE_SYSTEMS.map((m) => (
                <Checkbox
                  key={m}
                  checked={prefs.measures.includes(m)}
                  onChange={() =>
                    set({
                      measures: MEASURE_SYSTEMS.filter((x) =>
                        x === m ? !prefs.measures.includes(m) : prefs.measures.includes(x),
                      ),
                    })
                  }
                  hint={t(`prefs.systems.${m}.examples`)}
                >
                  {t(`prefs.systems.${m}.label`)}
                </Checkbox>
              ))}
            </div>
          </fieldset>
        )}
        <fieldset className={s.prefsSet}>
          <legend className={s.prefsLegend}>{t("prefs.hemisphere.legend")}</legend>
          <div className={`${s.prefsRadios} ${s.prefsRadiosDuo}`}>
            {HEMISPHERES.map((h) => (
              <ChoiceCard
                key={h}
                name="hemisphere"
                checked={prefs.hemisphere === h}
                onChange={() => set({ hemisphere: h })}
                title={t(`prefs.hemisphere.${h}`)}
                hint={t(`prefs.hemisphere.${h}Hint`)}
              />
            ))}
          </div>
        </fieldset>
      </PrefsSection>

      <PrefsSection
        id="display"
        title={t("display.title")}
        why={t("display.why")}
        isDefault={!Object.values(display).some(Boolean)}
        onReset={() => onDisplay(DEFAULT_DISPLAY)}
      >
        <fieldset className={s.prefsSet}>
          <legend className={shared.srOnly}>{t("display.title")}</legend>
          <div className={s.prefsBoxes}>
            {DISPLAY_SETTINGS.map(({ key, media }) => {
              const system = bySystem(media);
              const hint = t(`display.${key}.hint`);
              return (
                <Checkbox
                  key={key}
                  checked={system || display[key]}
                  disabled={system}
                  onChange={(e) => onDisplay({ ...display, [key]: e.target.checked })}
                  hint={system ? t("display.bySystem", { hint }) : hint}
                >
                  {t(`display.${key}.label`)}
                </Checkbox>
              );
            })}
          </div>
        </fieldset>
      </PrefsSection>
    </main>
  );
}

/** A section of a journal's or an account's page: its title and why beside (below on a phone), its settings. */
export function PrefsSection({
  id,
  title,
  why,
  isDefault = true,
  onReset,
  children,
}: {
  id: string;
  title: string;
  why: string;
  /** The section already holds its defaults: nothing to reset */
  isDefault?: boolean;
  /** Puts the section's settings back to their defaults */
  onReset?: () => void;
  children: ReactNode;
}) {
  const { t } = useTranslation("profile");
  const heading = useRef<HTMLHeadingElement>(null);
  return (
    <section className={s.prefsSection} id={`prefs-${id}`} aria-labelledby={`prefs-${id}-title`}>
      <div className={s.prefsIntro}>
        <h2 ref={heading} className={s.prefsTitle} id={`prefs-${id}-title`} tabIndex={-1}>
          {title}
        </h2>
        <p className={s.prefsWhy}>{why}</p>
        {/* Only once a setting has left its default. Named by what it shows, the section it
            resets said in its description. */}
        {!isDefault && onReset && (
          <button
            type="button"
            className={s.prefsReset}
            aria-describedby={`prefs-${id}-title`}
            // Once reset the button goes away and would drop the focus: it goes to the section's title.
            onClick={() => {
              onReset();
              heading.current?.focus();
            }}
          >
            <Icon icon={IconRestore} size={16} />
            {t("prefs.reset")}
          </button>
        )}
      </div>
      <div className={s.prefsBody}>{children}</div>
    </section>
  );
}

/* ===== « Tes étiquettes » ================================================== */

/** The width a label takes on the trunk, by its cut. */
const TRUNK_WIDTH = { round: 118, oval: 150, rect: 150, tall: 104 } as const;

export interface LabelsProps {
  data: JournalPageData;
  /** The labels' states (`labelStates` over the slice's facts) */
  states: LabelState[];
  /** The site's origin — what a label's shared link begins with */
  origin: string;
  /** A store's name, for a label a store earned */
  storeName?: (id: string) => string;
}

/**
 * « Tes étiquettes » — every label of the catalog pasted on the trunk: the ones earned tilted from
 * their seed, the others a dashed slot with their condition and how far along, the secret ones a
 * « ? » and a hint. A press shows one up close beside the trunk, with its date and what earned it,
 * and the ways to share it.
 */
export function Labels({ data, states, origin, storeName }: LabelsProps) {
  const { t } = useTranslation("labels");
  const { t: ts, lang } = useSiteTranslation();
  const { locale } = useUiTranslation();
  const hrefIn = useHrefOf();
  const via = useVia(data.recipes, storeName);
  const [family, setFamily] = useState<LabelFamily | "all">("all");
  const labelOf = (id: string) => data.labels.find((l) => l.id === id)!;
  const earned = earnedLabels(states);
  const [selected, setSelected] = useState(() => earned[0]?.id ?? states[0].id);
  const shown = states.filter((x) => family === "all" || labelOf(x.id).family === family);
  const sel = states.find((x) => x.id === selected) ?? states[0];
  const selLabel = labelOf(sel.id);
  const secretHidden = selLabel.secret && !sel.earned;
  const said = sel.earned && via(sel.earned.via);

  return (
    // `contenu`: where the skip link leads, should the page run no script.
    <main id="contenu" className={shared.container}>
      <Breadcrumb
        className={shared.crumbs}
        items={[
          { label: ts("journalMenu.journal"), href: hrefIn({ screen: "profile" }, lang) },
          { label: t("page.title") },
        ]}
      />
      <header className={s.labelsHead}>
        <div>
          <h1 className={shared.h1Page}>{t("page.title")}</h1>
          <p className={shared.lead}>
            {t("page.lede", { n: earned.length, of: data.labels.length })}
          </p>
        </div>
        <FilterChips
          label={t("page.families")}
          options={[
            { id: "all", label: t("page.all") },
            ...LABEL_FAMILIES.map((f) => ({ id: f, label: t(`families.${f}`) })),
          ]}
          selected={[family]}
          onToggle={(id) => setFamily(id as LabelFamily | "all")}
        />
      </header>
      <div className={s.labelsLayout}>
        <ul className={s.trunk} role="list">
          {shown.map((x) => {
            const label = labelOf(x.id);
            const name = label.secret && !x.earned ? t("secret") : label.title;
            // The button is named by what it shows under the label: its name, its date — or, for
            // a label still to earn, how far along it is, said aloud only.
            return (
              <li key={x.id} className={s.trunkSlot}>
                <button
                  type="button"
                  className={s.trunkButton}
                  aria-pressed={x.id === selected}
                  onClick={() => setSelected(x.id)}
                >
                  <span aria-hidden="true">
                    <LuggageLabel {...luggageProps(label, x)} width={TRUNK_WIDTH[label.shape]} />
                  </span>
                  <span className={s.labelName}>{name}</span>
                  {x.earned ? (
                    <span className={s.labelHand}>{formatStampDate(x.earned.date, locale)}</span>
                  ) : (
                    !label.secret && (
                      <span className={shared.srOnly}>
                        {t("progress", { n: x.progress.n, of: x.progress.of })}
                      </span>
                    )
                  )}
                </button>
              </li>
            );
          })}
        </ul>
        <Card className={s.labelDetail}>
          <span className={shared.eyebrow}>{t(`families.${selLabel.family}`)}</span>
          <LuggageLabel
            {...luggageProps(selLabel, sel)}
            width={200}
            tilt={sel.earned ? -3 : undefined}
          />
          <h2 className={s.labelDetailTitle}>{secretHidden ? t("secret") : selLabel.title}</h2>
          {!secretHidden && <p>{selLabel.cond}</p>}
          {sel.earned && (
            <>
              <p className={s.labelHandBig}>
                {t("earnedOn", { date: formatStampDate(sel.earned.date, locale) })}
                {said && (
                  <>
                    <br />
                    {said}
                  </>
                )}
              </p>
              <ShareLabel label={selLabel} origin={origin} />
            </>
          )}
          {!sel.earned && !selLabel.secret && (
            <>
              <p className={s.labelProgress}>
                {t("progress", { n: sel.progress.n, of: sel.progress.of })}
              </p>
              <Link
                className={shared.moreLink}
                href={hrefIn({ screen: "label", id: sel.id }, lang)}
              >
                {t("leadsTo")}
              </Link>
            </>
          )}
          {secretHidden && <p className={s.labelHandBig}>{selLabel.hint}</p>}
        </Card>
      </div>
    </main>
  );
}

/** Nothing to listen to: what is read only changes between the server and the browser. */
const noSubscription = () => () => {};

/** Share a label: the system's share sheet when there is one, else its link copied; or its image saved. */
function ShareLabel({ label, origin }: { label: LabelEntry; origin: string }) {
  const { t } = useTranslation("labels");
  const { t: ts, lang } = useSiteTranslation();
  const hrefIn = useHrefOf();
  const [copied, setCopied] = useState(false);
  // The clipboard refused (a browser that won't let the page write to it): the link is shown, selected.
  const [manual, setManual] = useState(false);
  const path = hrefIn({ screen: "label", id: label.id }, lang);
  const url = new URL(path, origin).href;
  const title = label.title;
  const share = async () => {
    const text = t("shareText", { title });
    try {
      if (navigator.share) {
        await navigator.share({ title, text, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch (e) {
      // The reader closed the share sheet: nothing to say. The clipboard refused: show the link.
      if (!(e instanceof DOMException && e.name === "AbortError")) setManual(true);
    }
  };
  // Known once hydrated: a page built ahead of time never draws the share sheet's button.
  const canShare = useSyncExternalStore(
    noSubscription,
    () => typeof navigator !== "undefined" && !!navigator.share,
    () => false,
  );
  return (
    <div className={s.labelShare}>
      <Button
        variant="secondary"
        full
        icon={<Icon icon={canShare ? IconShare : IconLink} />}
        onClick={share}
      >
        {canShare ? t("share") : t("copyLink")}
      </Button>
      <Button
        variant="ghost"
        full
        icon={<Icon icon={IconDownload} />}
        onClick={() =>
          saveLabelImage(
            label,
            { title, line: t("imageLine"), tagline: ts("brand.tagline") },
            path.slice(path.lastIndexOf("/") + 1),
          )
        }
      >
        {t("saveImage")}
      </Button>
      {manual && (
        <input
          className={a.authInput}
          readOnly
          value={url}
          aria-label={t("linkLabel")}
          onFocus={(e) => e.currentTarget.select()}
          // eslint-disable-next-line jsx-a11y/no-autofocus -- shown in answer to the reader's press: the link is there to be copied
          autoFocus
        />
      )}
      <span className={shared.srOnly} role="status">
        {copied ? t("copied") : ""}
      </span>
      {copied && (
        <span className={s.labelCopied} aria-hidden="true">
          {t("copied")}
        </span>
      )}
    </div>
  );
}

export interface LabelPageProps {
  data: LabelPageData;
  /** Offers to start a journal (« Commence ton carnet ») — not to a reader who has an account */
  signUp?: boolean;
}

/**
 * A label's public page — the same for everyone: the label, what it takes, the recipes that lead
 * there. No name, no date, no profile: sharing a label shares nothing of the reader.
 */
export function LabelPage({ data, signUp = true }: LabelPageProps) {
  const { t } = useTranslation("labels");
  const hrefIn = useHrefOf();
  const { label, lang } = data;
  return (
    // `contenu`: where the skip link leads, should the page run no script.
    <main id="contenu" className={`${shared.container} ${s.labelPublic}`}>
      <span className={shared.eyebrow}>
        {t("public.eyebrow", { family: t(`families.${label.family}`) })}
      </span>
      <LuggageLabel
        name={label.title}
        shape={label.shape}
        ink={label.ink}
        seed={label.id}
        {...(label.picture && { image: label.picture, imageAlt: "" })}
        width={240}
        tilt={-3}
      />
      <h1 className={shared.h1Page}>{label.title}</h1>
      <p className={shared.lead}>{label.lede}</p>
      {data.recipes.length > 0 && (
        <section className={s.labelPublicRecipes}>
          <h2 className={shared.blockTitle}>{t("leadsTo")}</h2>
          <Section>
            {data.recipes.map((r) => (
              <RecipeMention
                key={r.id}
                title={r.title}
                lang={r.lang}
                native={r.native}
                country={r.country}
                note={r.note}
                image={r.image}
                imageAlt={r.imageAlt}
                imageNote={r.sketch}
                href={hrefIn({ screen: "recipe", id: r.id }, lang)}
              />
            ))}
          </Section>
        </section>
      )}
      {signUp && (
        <Link className={shared.linkButtonPrimary} href={hrefIn({ screen: "signup" }, lang)}>
          {t("public.cta")}
        </Link>
      )}
    </main>
  );
}
