import { Card, ExplorerBadge, RecipeCard, ShoppingList } from "@atlas-gourmand/ui";
import { countries, recipes } from "./data";

export function Profile({ openRecipe }: { openRecipe: () => void }) {
  const stats: Array<[string, string]> = [
    ["4 / 24", "pays tamponnés"],
    ["8", "recettes goûtées"],
    ["3", "listes de courses bouclées"],
  ];
  return (
    <main style={{ maxWidth: 1160, margin: "0 auto", padding: "0 32px" }}>
      <header style={{ padding: "48px 0 24px", display: "flex", alignItems: "baseline", gap: 16 }}>
        <h1 style={{ font: "600 38px var(--font-display)" }}>Ton carnet de route</h1>
        <span style={{ font: "20px var(--font-hand)", color: "var(--visa-blue)" }}>
          explorateur depuis mars 2026
        </span>
      </header>
      <div
        style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 28 }}
      >
        {stats.map(([n, l]) => (
          <Card key={l} style={{ textAlign: "center" }}>
            <div style={{ font: "600 34px var(--font-display)", color: "var(--visa-red)" }}>
              {n}
            </div>
            <div
              style={{
                font: "600 12.5px var(--font-body)",
                letterSpacing: "0.05em",
                textTransform: "uppercase",
                color: "var(--text-muted)",
                marginTop: 4,
              }}
            >
              {l}
            </div>
          </Card>
        ))}
      </div>
      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 28, alignItems: "start" }}
      >
        <section>
          <h2 style={{ font: "600 24px var(--font-display)", marginBottom: 16 }}>
            Tampons collectionnés
          </h2>
          <Card style={{ backgroundImage: "var(--texture-paper)" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4,1fr)",
                gap: "24px 8px",
                justifyItems: "center",
              }}
            >
              {countries.slice(0, 4).map((c) => (
                <ExplorerBadge key={c.country} {...c} />
              ))}
              <ExplorerBadge country="Pérou" explored={false} />
              <ExplorerBadge country="Japon" explored={false} />
              <ExplorerBadge country="Thaïlande" explored={false} />
              <ExplorerBadge country="Liban" explored={false} />
            </div>
          </Card>
          <h2 style={{ font: "600 24px var(--font-display)", margin: "32px 0 16px" }}>
            À refaire très vite
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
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
