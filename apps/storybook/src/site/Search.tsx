import { useState } from "react";
import { FilterChips, Input, RecipeCard, Select } from "@atlas-gourmand/ui";
import { IconClock, IconSearch } from "@tabler/icons-react";
import { Icon } from "../icons";
import { pantry, recipes } from "./data";
import { ingredientSheets, INGREDIENT_CATEGORIES, utensilSheets } from "./encyclopediaData";
import { EncyclopediaEntry, type EncyclopediaView } from "./Encyclopedia";
import s from "./site.module.css";

/** Search text, folded: no case, no diacritics — « ngo » finds « Ngò gai ». */
const fold = (t: string) =>
  t.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase();

export function Search({
  query,
  onQuery,
  openRecipe,
  openEncyclopedia,
  isCooked,
}: {
  query: string;
  onQuery: (q: string) => void;
  openRecipe: () => void;
  openEncyclopedia: (v: EncyclopediaView) => void;
  isCooked: (id: string) => boolean;
}) {
  const [sel, setSel] = useState(["easy"]);
  const toggle = (id: string) =>
    setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const q = fold(query.trim());
  const hit = (...texts: Array<string | undefined>) => texts.some((t) => t && fold(t).includes(q));
  // The encyclopedia's sheets answer for what they're called anywhere — their name, their local
  // names, their species, the pantry's French name.
  const ingredients = q
    ? ingredientSheets.filter((i) =>
        hit(i.name, pantry[i.ref]?.name, i.botany?.species, ...i.names.map((n) => n.name)),
      )
    : [];
  const utensils = q
    ? utensilSheets.filter((u) => hit(u.name, u.categoryLabel, ...u.names.map((n) => n.name)))
    : [];
  // A recipe matches on its own words, or because a sheet that matched calls for it.
  const cited = new Set([...ingredients, ...utensils].flatMap((x) => x.recipes.map((m) => m.id)));
  const found = q
    ? recipes.filter((r) => cited.has(r.id) || hit(r.title, r.subtitle, r.country, r.region))
    : recipes;
  const sheets = ingredients.length + utensils.length;

  return (
    <main className={s.container}>
      <header className={s.searchHead}>
        <h1 className={s.h1Search}>Où va-t-on aujourd'hui ?</h1>
        <div className={s.searchBar}>
          <Input
            icon={<Icon icon={IconSearch} />}
            placeholder="Un plat, un pays, un ingrédient…"
            aria-label="Rechercher"
            type="search"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            style={{ flex: "1 1 240px", minWidth: 0, maxWidth: 520 }}
          />
          <Select
            aria-label="Trier"
            options={[
              { value: "newest", label: "Plus récentes" },
              { value: "cook-time", label: "Temps de cuisson" },
              { value: "difficulty", label: "Difficulté" },
            ]}
            style={{ flex: "0 1 190px", minWidth: 150 }}
          />
        </div>
        <div style={{ marginTop: 14 }}>
          <FilterChips
            selected={sel}
            onToggle={toggle}
            options={[
              { id: "under-30-min", label: "Moins de 30 min" },
              { id: "easy", label: "Facile" },
              { id: "veg", label: "Végétarien", ink: "green" },
              { id: "gluten-free", label: "Sans gluten", ink: "green" },
              { id: "spicy", label: "Épicé", ink: "red" },
              { id: "slow-cooked", label: "Mijoté" },
            ]}
          />
        </div>
      </header>
      <div className={s.resultCount} aria-live="polite">
        {found.length === 0
          ? "Aucune recette ne répond à ça pour l'instant"
          : `${found.length} recette${found.length > 1 ? "s" : ""} sur la carte`}
        {sheets > 0 && ` · ${sheets} fiche${sheets > 1 ? "s" : ""} dans l'encyclopédie`}
      </div>
      {sheets > 0 && (
        <section className={s.searchEncyclopedia} aria-labelledby="search-encyclopedia">
          <h2 className={s.blockTitle} id="search-encyclopedia">
            Dans l'encyclopédie
          </h2>
          <div className={s.encyclopediaGrid}>
            {ingredients.map((i) => (
              <EncyclopediaEntry
                key={i.ref}
                name={i.name}
                lang={i.lang}
                eyebrow={i.familyLabel ?? INGREDIENT_CATEGORIES[i.category]}
                sub={i.botany ? <i>{i.botany.species}</i> : pantry[i.ref]?.name}
                image={i.drawing.src}
                imageNote={i.name}
                onOpen={() => openEncyclopedia({ tab: "ingredients", item: i.ref })}
              />
            ))}
            {utensils.map((u) => (
              <EncyclopediaEntry
                key={u.id}
                name={u.name}
                lang={u.lang}
                eyebrow={u.categoryLabel}
                sub={u.region}
                image={u.sketch.src}
                imageNote={u.name}
                onOpen={() => openEncyclopedia({ tab: "utensils", item: u.id })}
              />
            ))}
          </div>
        </section>
      )}
      <div className={s.cardGrid}>
        {found.map((r) => (
          <RecipeCard
            key={r.id}
            {...r}
            imageNote={r.sketch}
            cooked={isCooked(r.id)}
            timeIcon={<Icon icon={IconClock} size={14} />}
            onClick={openRecipe}
          />
        ))}
      </div>
    </main>
  );
}
