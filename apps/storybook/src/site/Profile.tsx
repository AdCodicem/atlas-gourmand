import { Card, ExplorerBadge, RecipeCard, ShoppingList } from "@atlas-gourmand/ui";
import { countries, recipes } from "./data";
import s from "./site.module.css";

export function Profile({ openRecipe }: { openRecipe: () => void }) {
  const stats: Array<[string, string]> = [
    ["4 / 24", "pays tamponnés"],
    ["8", "recettes goûtées"],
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
          <h2 className={s.blockTitle}>Tampons collectionnés</h2>
          <Card style={{ backgroundImage: "var(--texture-paper)" }}>
            <div className={s.profileBadges}>
              {countries.slice(0, 4).map((c) => (
                <ExplorerBadge key={c.country} {...c} />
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
              <RecipeCard key={r.id} {...r} imageNote={r.sketch} onClick={openRecipe} />
            ))}
          </div>
        </section>
        <ShoppingList
          items={[
            { id: "1", label: "400 g de nouilles bánh phở" },
            { id: "2", label: "800 g de plat de côte" },
            { id: "3", label: "60 g de gingembre frais" },
            { id: "4", label: "3 étoiles d'anis" },
            { id: "5", label: "1 botte de coriandre & basilic thaï" },
            { id: "6", label: "3 c. à s. de nuoc-mâm" },
          ]}
        />
      </div>
    </main>
  );
}
