import {
  Card,
  Checkbox,
  ExplorerBadge,
  FilterChips,
  RecipeCard,
  Section,
  ShoppingList,
  Stamp,
  type DisplayPrefs,
  type ShoppingListProps,
} from "@atlas-gourmand/ui";
import { countries, recipes, type CookedStamp, type DemoRecipe } from "./data";
import { tagSign } from "./facetIcons";
import { dietLabel, PROFILE_DIETS } from "./searchModel";
import { useMedia } from "./useMedia";
import { hrefOf } from "./routes";
import s from "./site.module.css";

/** The accessible display's four settings, as the profile writes them. */
const DISPLAY_SETTINGS: Array<{
  key: keyof DisplayPrefs;
  label: string;
  hint: string;
  /** The system preference that already turns it on */
  media?: string;
}> = [
  {
    key: "highContrast",
    label: "Contraste renforcé",
    hint: "Encres plus foncées, papier plus clair, repère de focus plus épais.",
    media: "(prefers-contrast: more)",
  },
  {
    key: "plainPaper",
    label: "Matières retirées",
    hint: "Ni froissures, ni plis, ni jaunissement ; ce qui est collé est posé droit.",
    media: "(prefers-contrast: more)",
  },
  {
    key: "reducedMotion",
    label: "Mouvement réduit",
    hint: "Plus d'animation ni de défilement glissé ; le minuteur sonne sans clignoter.",
    media: "(prefers-reduced-motion: reduce)",
  },
  {
    key: "readableHand",
    label: "Écriture lisible",
    hint: "Les annotations manuscrites passent en caractères d'imprimerie.",
  },
];

/** The countries already stamped before this visit — the journal's four badges. */
const EXPLORED = countries.slice(0, 4);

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
  // What the system already asks for: the box shows it ticked, and can't untick it.
  const systemContrast = useMedia("(prefers-contrast: more)");
  const systemMotion = useMedia("(prefers-reduced-motion: reduce)");
  const bySystem = (media?: string) =>
    media === "(prefers-contrast: more)"
      ? systemContrast
      : media === "(prefers-reduced-motion: reduce)"
        ? systemMotion
        : false;
  // The stamps earned during the visit, the most recent stop first.
  const journal = cooked
    .map((c) => ({ stamp: c, recipe: recipes.find((r) => r.id === c.id) }))
    .filter((e): e is { stamp: CookedStamp; recipe: DemoRecipe } => !!e.recipe);

  const madeIn = (code: string) => journal.filter((e) => e.recipe.countryCode === code).length;
  // A country only adds to the count if it wasn't already in the journal.
  const newCountries = new Set(
    journal
      .map((e) => e.recipe.countryCode)
      .filter((cc) => !EXPLORED.some((e) => e.countryCode === cc)),
  );

  const stats: Array<[string, string, string]> = [
    ["countries", `${EXPLORED.length + newCountries.size} / 24`, "pays tamponnés"],
    ["recipes", `${8 + journal.length}`, "recettes goûtées"],
    ["lists", "3", "listes de courses bouclées"],
  ];
  return (
    <main className={s.container}>
      <header className={s.profileHead}>
        <h1 className={s.h1Page}>Ton carnet de route</h1>
        <span className={s.profileSince}>explorateur depuis mars 2026</span>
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
          <h2 className={s.blockTitle}>Ton régime</h2>
          <Card className={s.profileDiets}>
            <FilterChips
              label="Ce que je ne mange pas"
              options={PROFILE_DIETS.map((d) => ({
                id: d,
                label: dietLabel(d),
                icon: tagSign(`diet:${d}`),
              }))}
              selected={diets}
              onToggle={(d) =>
                onDiets(diets.includes(d) ? diets.filter((x) => x !== d) : [...diets, d])
              }
            />
            <p className={s.profileDietsHint}>
              Chaque recette prend d'elle-même les remplacements qui te conviennent, et te le dit.
            </p>
          </Card>
          {/* The accessible display, one setting at a time; the header's switch sets all four. */}
          <h2 className={`${s.blockTitle} ${s.blockTitleGap}`} id="display-title">
            Ton affichage
          </h2>
          <Card className={s.profileDisplay}>
            <fieldset className={s.profileDisplaySet} aria-labelledby="display-title">
              {DISPLAY_SETTINGS.map(({ key, label, hint, media }) => {
                const system = bySystem(media);
                return (
                  <Checkbox
                    key={key}
                    checked={system || display[key]}
                    disabled={system}
                    onChange={(e) => onDisplay({ ...display, [key]: e.target.checked })}
                    hint={system ? `${hint} Ton système le demande déjà.` : hint}
                  >
                    {label}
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
              <h2 className={`${s.blockTitle} ${s.blockTitleGap}`}>Derniers tampons</h2>
              <Card style={{ backgroundImage: "var(--texture-paper)" }}>
                <ul className={s.stampLog}>
                  {journal.map(({ stamp, recipe }) => (
                    <li key={stamp.id} className={s.stampLogItem}>
                      <Stamp
                        countryCode={recipe.countryCode}
                        country={recipe.country}
                        region={recipe.region}
                        ink={recipe.ink}
                        shape={recipe.stampShape}
                        size={96}
                        tilt={-2}
                        worn="heavy"
                      />
                      <span className={s.stampLogTitle}>{recipe.title}</span>
                      <span className={s.stampLogDate}>goûtée le {stamp.date}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </>
          )}
          <h2 className={`${s.blockTitle} ${s.blockTitleGap}`}>Tampons collectionnés</h2>
          <Card style={{ backgroundImage: "var(--texture-paper)" }}>
            <div className={s.profileBadges}>
              {EXPLORED.map((c) => (
                <ExplorerBadge
                  key={c.countryCode}
                  {...c}
                  count={(c.count ?? 0) + madeIn(c.countryCode)}
                />
              ))}
              <ExplorerBadge countryCode="PE" country="Pérou" explored={false} />
              <ExplorerBadge countryCode="JP" country="Japon" explored={false} />
              <ExplorerBadge countryCode="TH" country="Thaïlande" explored={false} />
              <ExplorerBadge countryCode="LB" country="Liban" explored={false} />
            </div>
          </Card>
          <h2 className={`${s.blockTitle} ${s.blockTitleGap}`}>À refaire très vite</h2>
          <Section>
            <div className={s.duoGrid}>
              {recipes
                .filter((r) => !r.mother)
                .slice(0, 2)
                .map((r) => (
                  <RecipeCard
                    key={r.id}
                    {...r}
                    imageNote={r.sketch}
                    cooked={journal.some((e) => e.recipe.id === r.id)}
                    href={hrefOf({ screen: "recipe", id: r.id })}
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
