import { useRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { IconCheck, IconRestore } from "@tabler/icons-react";
import { Checkbox, DEFAULT_DISPLAY, type DisplayPrefs } from "@atlas-gourmand/ui";
import { Icon } from "../icons";
import { avoidSign, tagSign, useMedia } from "@atlas-gourmand/site";
import shared from "@atlas-gourmand/site/page.module.css";
import { useContent } from "./content";
import {
  ALLERGENS,
  AVOIDS,
  MEASURE_SYSTEMS,
  DEFAULT_PREFS,
  REGIME_IMPLIES,
  REGIMES,
  SERVINGS_RANGE,
  avoided,
  type Avoid,
  type Prefs,
} from "./journal";
import { ChoiceCard, JournalTabs, useNorList } from "./journalUi";
import s from "./site.module.css";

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
  AVOIDS.map((a) => [a, a === "no-alliums" ? ["garlic", "onion"] : [a]]),
) as Record<Avoid, SummaryWord[]>;

/**
 * « Tes préférences » — said once, followed everywhere: the regime and what the reader avoids
 * besides (cumulative, what the regime already leaves out ticked and locked « compris »), the
 * allergies (stronger: said in red on a recipe, left out of the search), the servings and the oven,
 * the store, the measures and the hemisphere, the display. Every setting is saved as it is touched;
 * nothing to submit, and no vermilion button on the page.
 */
export function Preferences({
  signedIn,
  prefs,
  onPrefs,
  display,
  onDisplay,
}: {
  signedIn: boolean;
  prefs: Prefs;
  onPrefs: (prefs: Prefs) => void;
  display: DisplayPrefs;
  onDisplay: (prefs: DisplayPrefs) => void;
}) {
  const { t } = useTranslation("profile");
  const { stores } = useContent();
  const list = useNorList();
  const set = (change: Partial<Prefs>) => onPrefs({ ...prefs, ...change });
  const implied = REGIME_IMPLIES[prefs.regime];
  const out = avoided(prefs);
  const summary =
    out.length === 0
      ? t("prefs.summary.none")
      : t("prefs.summary.some", {
          list: list(out.flatMap((a) => SUMMARY_WORDS[a].map((w) => t(`prefs.words.${w}`)))),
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
    <main className={shared.container}>
      <header className={s.prefsHead}>
        <div>
          <h1 className={s.h1Page}>{t("prefs.title")}</h1>
          <p className={s.lead}>{t("prefs.lede")}</p>
        </div>
        <span className={s.savedNote}>
          <Icon icon={IconCheck} size={16} />
          {signedIn ? t("prefs.saved") : t("prefs.savedDevice")}
        </span>
      </header>
      <JournalTabs current="preferences" />
      <nav className={s.prefsAnchors} aria-label={t("prefs.anchors.label")}>
        {SECTIONS.map((id) => (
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
                    avoid: prefs.avoid.filter((a) => !REGIME_IMPLIES[r].includes(a)),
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
            {AVOIDS.map((a) => {
              const locked = implied.includes(a);
              const on = locked || prefs.avoid.includes(a);
              return (
                // Pressed: avoided — red, the sign struck through; otherwise eaten — green, the sign whole.
                <button
                  key={a}
                  type="button"
                  className={s.prefsChip}
                  data-state={locked ? "implied" : on ? "without" : "with"}
                  aria-pressed={on}
                  disabled={locked}
                  onClick={() => set({ avoid: toggle(prefs.avoid, a) })}
                >
                  <span className={s.prefsChipSign}>{avoidSign(`diet:${a}`, on)}</span>
                  {t(`prefs.avoids.${a}`)}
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
          <legend className={s.visuallyHidden}>{t("prefs.allergy.label")}</legend>
          <div className={s.prefsChips}>
            {ALLERGENS.map((a) => {
              const on = prefs.allergies.includes(a);
              return (
                <button
                  key={a}
                  type="button"
                  className={s.prefsChip}
                  data-state={on ? "without" : "with"}
                  aria-pressed={on}
                  onClick={() => set({ allergies: toggle(prefs.allergies, a) })}
                >
                  <span className={s.prefsChipSign}>{avoidSign(`diet:${a}`, on)}</span>
                  {t(`prefs.allergens.${a}`)}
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

      <PrefsSection
        id="shop"
        title={t("prefs.shop.title")}
        why={t("prefs.shop.why")}
        isDefault={prefs.store === DEFAULT_PREFS.store}
        onReset={() => set({ store: DEFAULT_PREFS.store })}
      >
        <fieldset className={s.prefsSet}>
          <legend className={s.visuallyHidden}>{t("prefs.shop.legend")}</legend>
          <div className={s.prefsRadios}>
            {stores.map((st) => (
              <ChoiceCard
                key={st.layout.id}
                name="store"
                checked={prefs.store === st.layout.id}
                onChange={() => set({ store: st.layout.id })}
                title={st.layout.name}
                hint={st.note}
              />
            ))}
          </div>
        </fieldset>
      </PrefsSection>

      <PrefsSection
        id="units"
        title={t("prefs.units.title")}
        why={t("prefs.units.why")}
        isDefault={
          prefs.measures.join() === DEFAULT_PREFS.measures.join() &&
          prefs.hemisphere === DEFAULT_PREFS.hemisphere
        }
        onReset={() =>
          set({ measures: DEFAULT_PREFS.measures, hemisphere: DEFAULT_PREFS.hemisphere })
        }
      >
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
          <legend className={s.visuallyHidden}>{t("display.title")}</legend>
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

/** A section of the page: its title and why beside (below on a phone), its settings. */
function PrefsSection({
  id,
  title,
  why,
  isDefault,
  onReset,
  children,
}: {
  id: (typeof SECTIONS)[number];
  title: string;
  why: string;
  /** The section already holds its defaults: nothing to reset */
  isDefault: boolean;
  /** Puts the section's settings back to their defaults */
  onReset: () => void;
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
        {!isDefault && (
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
