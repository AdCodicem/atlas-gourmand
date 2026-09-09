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

/** Les pays déjà tamponnés avant cette visite — les quatre badges du carnet. */
const EXPLORED = countries.slice(0, 4);

export function Profile({
  openRecipe,
  cooked,
  basket,
  onRemove,
  onClear,
}: {
  openRecipe: () => void;
  cooked: CookedStamp[];
  basket: BasketLine[];
  onRemove: (ref: string) => void;
  onClear: () => void;
}) {
  // Les tampons gagnés pendant la visite, la plus fraîche escale en tête.
  const journal = cooked
    .map((c) => ({ stamp: c, recipe: recipes.find((r) => r.id === c.id) }))
    .filter((e): e is { stamp: CookedStamp; recipe: DemoRecipe } => !!e.recipe);

  const madeIn = (country: string) => journal.filter((e) => e.recipe.country === country).length;
  // Un pays ne compte en plus que s'il n'était pas déjà dans le carnet.
  const newCountries = new Set(
    journal.map((e) => e.recipe.country).filter((c) => !EXPLORED.some((e) => e.country === c)),
  );

  const stats: Array<[string, string]> = [
    [`${EXPLORED.length + newCountries.size} / 24`, "pays tamponnés"],
    [`${8 + journal.length}`, "recettes goûtées"],
    ["3", "listes de courses bouclées"],
  ];
  return (
    <main className={s.container}>
      <header className={s.profileHead}>
        <h1 className={s.h1Page}>Ton carnet de route</h1>
        <span className={s.profileSince}>explorateur depuis mars 2026</span>
      </header>
      <div className={s.statGrid}>
        {stats.map(([n, l]) => (
          <Card key={l} className={s.statTile}>
            <div className={s.statN}>{n}</div>
            <div className={s.statLabel}>{l}</div>
          </Card>
        ))}
      </div>
      <div className={s.profileLayout}>
        <section>
          {/* Les tampons de la visite en cours : c'est là qu'atterrit le geste
              qu'on vient de faire en bas d'une recette. Rien à montrer tant que
              rien n'a été tamponné — le carnet n'affiche pas de page blanche. */}
          {journal.length > 0 && (
            <>
              <h2 className={s.blockTitle}>Derniers tampons</h2>
              <Card style={{ backgroundImage: "var(--texture-paper)" }}>
                <ul className={s.stampLog}>
                  {journal.map(({ stamp, recipe }) => (
                    <li key={stamp.id} className={s.stampLogItem}>
                      <Stamp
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
                <ExplorerBadge key={c.country} {...c} count={(c.count ?? 0) + madeIn(c.country)} />
              ))}
              <ExplorerBadge country="Pérou" explored={false} />
              <ExplorerBadge country="Japon" explored={false} />
              <ExplorerBadge country="Thaïlande" explored={false} />
              <ExplorerBadge country="Liban" explored={false} />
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
        <ShoppingList items={basket} onRemove={onRemove} onClear={onClear} />
      </div>
    </main>
  );
}
