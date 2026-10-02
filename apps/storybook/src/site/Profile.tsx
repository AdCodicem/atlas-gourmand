import {
  Card,
  ExplorerBadge,
  RecipeCard,
  ShoppingList,
  Stamp,
  type BasketLine,
} from "@atlas-gourmand/ui";
import { countries, recipes, type CookedStamp, type DemoRecipe } from "./data";
import s from "./site.module.css";

/** The countries already stamped before this visit — the journal's four badges. */
const EXPLORED = countries.slice(0, 4);

export function Profile({
  openRecipe,
  cooked,
  basket,
  onRemove,
  onClear,
  onOpen,
  openable,
}: {
  openRecipe: () => void;
  cooked: CookedStamp[];
  basket: BasketLine[];
  onRemove: (ref: string) => void;
  onClear: () => void;
  /** Opens a foodstuff's sheet in the cellar, on its addresses */
  onOpen: (ref: string) => void;
  openable: (ref: string) => boolean;
}) {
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
          {/* The stamps of the current visit: this is where the gesture just
              made at the bottom of a recipe lands. Nothing to show as long as
              nothing has been stamped — the journal doesn't display a blank page. */}
          {journal.length > 0 && (
            <>
              <h2 className={s.blockTitle}>Derniers tampons</h2>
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
          <h2 className={`${s.blockTitle}${journal.length > 0 ? ` ${s.blockTitleGap}` : ""}`}>
            Tampons collectionnés
          </h2>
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
          <div className={s.duoGrid}>
            {recipes.slice(0, 2).map((r) => (
              <RecipeCard
                key={r.id}
                {...r}
                imageNote={r.sketch}
                cooked={journal.some((e) => e.recipe.id === r.id)}
                onClick={openRecipe}
              />
            ))}
          </div>
        </section>
        <ShoppingList
          items={basket}
          onRemove={onRemove}
          onClear={onClear}
          onOpen={onOpen}
          openable={openable}
        />
      </div>
    </main>
  );
}
