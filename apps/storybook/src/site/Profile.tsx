import { useTranslation } from "react-i18next";
import {
  Card,
  Checkbox,
  countryLabel,
  ExplorerBadge,
  FilterChips,
  RecipeCard,
  Section,
  ShoppingList,
  NativeNameText,
  shownNativeName,
  Stamp,
  type DisplayPrefs,
  type ShoppingListProps,
} from "@atlas-gourmand/ui";
import { useContent } from "./content";
import { formatStampDate, type CookedStamp, type DemoCountry, type DemoRecipe } from "./data";
import { tagSign } from "./facetIcons";
import { dietLabel, PROFILE_DIETS } from "./searchModel";
import { useMedia } from "./useMedia";
import { useHref } from "./routes";
import { stampPrint } from "./origins";
import s from "./site.module.css";

/** The accessible display's four settings, in the profile's order — their words are the catalog's. */
const DISPLAY_SETTINGS: Array<{
  key: keyof DisplayPrefs;
  /** The system preference that already turns it on */
  media?: string;
}> = [
  { key: "highContrast", media: "(prefers-contrast: more)" },
  { key: "plainPaper", media: "(prefers-contrast: more)" },
  { key: "reducedMotion", media: "(prefers-reduced-motion: reduce)" },
  { key: "readableHand" },
];

/** The countries of the passport still to discover — slots, no stamp yet. */
const UNEXPLORED = ["PE", "JP", "TH", "LB"];

export function Profile({
  cooked,
  list,
  diets,
  onDiets,
  display,
  onDisplay,
}: {
  cooked: CookedStamp[];
  /** The shopping list, as the header's drawer shows it — same basket, same checks */
  list: ShoppingListProps;
  /** The diets declared: every recipe picks the alternatives that suit them */
  diets: string[];
  onDiets: (diets: string[]) => void;
  /** « Affichage accessible »: the header's switch turns all four on, here they go one by one */
  display: DisplayPrefs;
  onDisplay: (prefs: DisplayPrefs) => void;
}) {
  const { t } = useTranslation("profile");
  const content = useContent();
  const { countries, recipes, locale } = content;
  const href = useHref();
  // What the system already asks for: the box shows it ticked, and can't untick it.
  const systemContrast = useMedia("(prefers-contrast: more)");
  const systemMotion = useMedia("(prefers-reduced-motion: reduce)");
  const bySystem = (media?: string) =>
    media === "(prefers-contrast: more)"
      ? systemContrast
      : media === "(prefers-reduced-motion: reduce)"
        ? systemMotion
        : false;
  // The countries already stamped before this visit — the journal's four badges.
  const explored = countries.slice(0, 4);
  /** A country of the passport, by its code, in the reader's words. */
  const passport = (cc: string): DemoCountry =>
    countries.find((c) => c.countryCode === cc) ?? {
      countryCode: cc,
      country: countryLabel(cc, locale),
    };
  // The stamps earned during the visit, the most recent stop first.
  const journal = cooked
    .map((c) => ({ stamp: c, recipe: recipes.find((r) => r.id === c.id) }))
    .filter((e): e is { stamp: CookedStamp; recipe: DemoRecipe } => !!e.recipe);

  const madeIn = (code: string) => journal.filter((e) => e.recipe.countryCode === code).length;
  // A country only adds to the count if it wasn't already in the journal.
  const newCountries = new Set(
    journal
      .map((e) => e.recipe.countryCode)
      .filter((cc) => !explored.some((e) => e.countryCode === cc)),
  );

  const countryCount = explored.length + newCountries.size;
  const recipeCount = 8 + journal.length;
  const listCount = 3;
  const stats: Array<[string, string, string]> = [
    ["countries", `${countryCount} / 24`, t("stats.countries", { count: countryCount })],
    ["recipes", `${recipeCount}`, t("stats.recipes", { count: recipeCount })],
    ["lists", `${listCount}`, t("stats.lists", { count: listCount })],
  ];
  return (
    <main className={s.container}>
      <header className={s.profileHead}>
        <h1 className={s.h1Page}>{t("head.title")}</h1>
        <span className={s.profileSince}>{t("head.since")}</span>
      </header>
      <div className={s.statGrid}>
        {stats.map(([id, n, l]) => (
          <Card key={id} className={s.statTile}>
            <div className={s.statN}>{n}</div>
            <div className={s.statLabel}>{l}</div>
          </Card>
        ))}
      </div>
      <div className={s.profileLayout}>
        <section>
          {/* Declared once, followed everywhere: a recipe opens with the alternatives that suit,
              and says so — or says what nothing replaces, and which sister suits. */}
          <h2 className={s.blockTitle}>{t("diets.title")}</h2>
          <Card className={s.profileDiets}>
            <FilterChips
              label={t("diets.label")}
              options={PROFILE_DIETS.map((d) => ({
                id: d,
                label: dietLabel(d, content),
                icon: tagSign(`diet:${d}`),
              }))}
              selected={diets}
              onToggle={(d) =>
                onDiets(diets.includes(d) ? diets.filter((x) => x !== d) : [...diets, d])
              }
            />
            <p className={s.profileDietsHint}>{t("diets.hint")}</p>
          </Card>
          {/* The accessible display, one setting at a time; the header's switch sets all four. */}
          <h2 className={`${s.blockTitle} ${s.blockTitleGap}`} id="display-title">
            {t("display.title")}
          </h2>
          <Card className={s.profileDisplay}>
            <fieldset className={s.profileDisplaySet} aria-labelledby="display-title">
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
            </fieldset>
          </Card>
          {/* The stamps of the current visit: this is where the gesture just
              made at the bottom of a recipe lands. Nothing to show as long as
              nothing has been stamped — the journal doesn't display a blank page. */}
          {journal.length > 0 && (
            <>
              <h2 className={`${s.blockTitle} ${s.blockTitleGap}`}>{t("passport.latest")}</h2>
              <Card style={{ backgroundImage: "var(--texture-paper)" }}>
                <ul className={s.stampLog}>
                  {journal.map(({ stamp, recipe }) => (
                    <li key={stamp.id} className={s.stampLogItem}>
                      {/* The stamp a recipe earned grows from the recipe's id, as on its page. */}
                      <Stamp
                        countryCode={recipe.countryCode}
                        country={recipe.country}
                        region={recipe.region}
                        {...recipe.stamp}
                        readAs={{ country: recipe.country, region: recipe.region }}
                        ink={recipe.ink}
                        shape={recipe.stampShape}
                        seed={recipe.id}
                        size={96}
                        tilt={-2}
                        worn="heavy"
                      />
                      <span className={s.stampLogTitle} lang={recipe.lang}>
                        {recipe.title}
                      </span>
                      {shownNativeName(recipe.title, recipe.native) && (
                        <span className={s.stampLogNative}>
                          <NativeNameText native={recipe.native!} />
                        </span>
                      )}
                      <span className={s.stampLogDate}>
                        {t("passport.tasted", { date: formatStampDate(stamp.date, locale) })}
                      </span>
                    </li>
                  ))}
                </ul>
              </Card>
            </>
          )}
          <h2 className={`${s.blockTitle} ${s.blockTitleGap}`}>{t("passport.collected")}</h2>
          <Card style={{ backgroundImage: "var(--texture-paper)" }}>
            <div className={s.profileBadges}>
              {explored.map((c) => (
                <ExplorerBadge
                  key={c.countryCode}
                  {...c}
                  stamp={stampPrint(c.countryCode, c.regionId)}
                  seed={c.regionId ?? c.countryCode}
                  count={(c.count ?? 0) + madeIn(c.countryCode)}
                />
              ))}
              {UNEXPLORED.map((cc) => (
                <ExplorerBadge
                  key={cc}
                  {...passport(cc)}
                  stamp={stampPrint(cc)}
                  seed={cc}
                  explored={false}
                />
              ))}
            </div>
          </Card>
          <h2 className={`${s.blockTitle} ${s.blockTitleGap}`}>{t("again.title")}</h2>
          <Section>
            <div className={s.duoGrid}>
              {recipes
                .filter((r) => !r.mother)
                .slice(0, 2)
                .map((r) => (
                  <RecipeCard
                    key={r.id}
                    {...r}
                    seed={r.id}
                    imageNote={r.sketch}
                    cooked={journal.some((e) => e.recipe.id === r.id)}
                    href={href({ screen: "recipe", id: r.id })}
                  />
                ))}
            </div>
          </Section>
        </section>
        <ShoppingList {...list} />
      </div>
    </main>
  );
}
