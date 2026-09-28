import { useState } from "react";
import { Button, ExplorerBadge, Tag } from "@atlas-gourmand/ui";
import { countries } from "./data";
import type { ScreenId } from "./Header";
import s from "./site.module.css";

export function Explore({ go }: { go: (s: ScreenId) => void }) {
  const continents: Array<[string, string]> = [
    ["all", "Tous"],
    ["asia", "Asie"],
    ["europe", "Europe"],
    ["africa", "Afrique"],
    ["americas", "Amériques"],
  ];
  const [sel, setSel] = useState("all");
  const list = countries.filter((c) => sel === "all" || c.continent === sel);
  return (
    <main className={s.container}>
      <header className={s.pageHead}>
        <h1 className={s.h1Page}>Ton carnet de tampons</h1>
        <p className={s.lead}>
          Chaque pays goûté laisse un tampon dans ton passeport. Les pages blanches n'attendent que
          toi.
        </p>
      </header>
      <div className={s.chipRow}>
        {continents.map(([id, label]) => (
          <Tag key={id} selected={sel === id} onClick={() => setSel(id)}>
            {label}
          </Tag>
        ))}
      </div>
      <section className={s.passport}>
        <div className={s.badgeGrid}>
          {list.map((c) => (
            <ExplorerBadge key={c.countryCode} {...c} explored={!!c.count} />
          ))}
        </div>
      </section>
      <div className={s.nextStop}>
        <span className={s.handLg}>
          prochaine escale conseillée : le Pérou — le ceviche n'attend pas !
        </span>
        <Button variant="secondary" size="sm" onClick={() => go("search")}>
          Trouver une recette péruvienne
        </Button>
      </div>
    </main>
  );
}
