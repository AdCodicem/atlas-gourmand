import { useState } from "react";
import { Button, ExplorerBadge, Tag } from "@atlas-gourmand/ui";
import { countries } from "./data";
import type { ScreenId } from "./Header";

export function Explore({ go }: { go: (s: ScreenId) => void }) {
  const continents = ["Tous", "Asie", "Europe", "Afrique", "Amériques"];
  const [sel, setSel] = useState("Tous");
  const list = countries.filter((c) => sel === "Tous" || c.continent === sel);
  return (
    <main style={{ maxWidth: 1160, margin: "0 auto", padding: "0 32px" }}>
      <header style={{ padding: "48px 0 24px", maxWidth: "60ch" }}>
        <h1 style={{ font: "600 38px var(--font-display)" }}>Ton carnet de tampons</h1>
        <p
          style={{
            font: "16px/1.6 var(--font-body)",
            color: "var(--text-secondary)",
            margin: "10px 0 0",
          }}
        >
          Chaque pays goûté laisse un tampon dans ton passeport. Les pages blanches n'attendent que
          toi.
        </p>
      </header>
      <div style={{ display: "flex", gap: 8, marginBottom: 28 }}>
        {continents.map((c) => (
          <Tag key={c} selected={sel === c} onClick={() => setSel(c)}>
            {c}
          </Tag>
        ))}
      </div>
      <section
        style={{
          background: "var(--surface-card)",
          border: "1px solid var(--border-soft)",
          borderRadius: "var(--radius-lg)",
          boxShadow: "var(--shadow-card)",
          padding: "36px 28px",
          backgroundImage: "var(--texture-paper)",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(5, 1fr)",
            gap: "28px 12px",
            justifyItems: "center",
          }}
        >
          {list.map((c) => (
            <ExplorerBadge key={c.country} {...c} explored={!!c.count} />
          ))}
        </div>
      </section>
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 24 }}>
        <span style={{ font: "19px var(--font-hand)", color: "var(--text-muted)" }}>
          prochaine escale conseillée : le Pérou — le ceviche n'attend pas !
        </span>
        <Button variant="secondary" size="sm" onClick={() => go("search")}>
          Trouver une recette péruvienne
        </Button>
      </div>
    </main>
  );
}
