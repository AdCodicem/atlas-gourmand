import { useState } from "react";
import { FilterChips, Input, RecipeCard, Select } from "@atlas-gourmand/ui";
import { Clock, Search as SearchIcon } from "lucide-react";
import { Icon } from "../icons";
import { recipes } from "./data";
import s from "./site.module.css";

export function Search({
  openRecipe,
  isCooked,
}: {
  openRecipe: () => void;
  isCooked: (id: string) => boolean;
}) {
  const [sel, setSel] = useState(["facile"]);
  const toggle = (id: string) =>
    setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  return (
    <main className={s.container}>
      <header className={s.searchHead}>
        <h1 className={s.h1Search}>Où va-t-on aujourd'hui ?</h1>
        <div className={s.searchBar}>
          <Input
            icon={<Icon icon={SearchIcon} />}
            placeholder="Un plat, un pays, un ingrédient…"
            style={{ flex: "1 1 240px", minWidth: 0, maxWidth: 520 }}
          />
          <Select
            options={["Plus récentes", "Temps de cuisson", "Difficulté"]}
            style={{ flex: "0 1 190px", minWidth: 150 }}
          />
        </div>
        <div style={{ marginTop: 14 }}>
          <FilterChips
            selected={sel}
            onToggle={toggle}
            options={[
              { id: "-30", label: "Moins de 30 min" },
              { id: "facile", label: "Facile" },
              { id: "veg", label: "Végétarien", ink: "green" },
              { id: "sansgluten", label: "Sans gluten", ink: "green" },
              { id: "epice", label: "Épicé", ink: "red" },
              { id: "mijote", label: "Mijoté" },
            ]}
          />
        </div>
      </header>
      <div className={s.resultCount}>6 recettes sur la carte</div>
      <div className={s.cardGrid}>
        {recipes.map((r) => (
          <RecipeCard
            key={r.id}
            {...r}
            imageNote={r.sketch}
            cooked={isCooked(r.id)}
            timeIcon={<Icon icon={Clock} size={14} />}
            onClick={openRecipe}
          />
        ))}
      </div>
    </main>
  );
}
