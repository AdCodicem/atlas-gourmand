import { useState } from "react";
import {
  AtlasMap,
  Tag,
  lookupCountry,
  lookupCountryCode,
  type AtlasView,
} from "@atlas-gourmand/ui";
import { places } from "./data";
import s from "./site.module.css";

/** Les recettes que le niveau courant de la carte laisse voir. */
function atLevel(view: AtlasView) {
  return places.filter((p) => {
    if (view.level === "world") return true;
    const geo = lookupCountry(p.country);
    if (view.level === "continent") return geo?.c === view.continent;
    if (lookupCountryCode(p.country) !== lookupCountryCode(view.country ?? "")) return false;
    return view.level === "country" || p.region === view.region;
  });
}

export function Carte({ openRecipe }: { openRecipe: () => void }) {
  const [view, setView] = useState<AtlasView>({ level: "world" });
  const [picked, setPicked] = useState<string>();
  const list = atLevel(view);

  return (
    <main className={s.container}>
      <header className={s.pageHead}>
        <h1 className={s.h1Page}>La carte du carnet</h1>
        <p className={s.lead}>
          Déplie-la et descends jusqu'à la rue : le monde entier, un continent, un pays, une région.
          Chaque punaise est une recette rapportée de là-bas.
        </p>
      </header>

      <AtlasMap
        places={places}
        view={view}
        onViewChange={(next) => {
          setView(next);
          setPicked(undefined);
        }}
        selected={picked}
        onSelectPlace={(p) => setPicked(p.id)}
        seed="la carte du carnet"
        label="Carte des recettes d'Atlas Gourmand"
      />

      <section className={s.mapCatch}>
        <div className={s.sectionHead}>
          <h2 className={s.h2}>
            {list.length} recette{list.length > 1 ? "s" : ""}
            {view.level === "world" ? " au carnet" : " par ici"}
          </h2>
          <span className={s.hand}>
            {view.level === "world"
              ? "clique un pays pour t'en approcher"
              : view.level === "region"
                ? "tu y es"
                : "descends encore d'un cran"}
          </span>
        </div>
        <ul className={s.mapList}>
          {list.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                className={s.mapRow}
                data-on={p.id === picked || undefined}
                onClick={() => {
                  setPicked(p.id);
                  if (p.id === picked) openRecipe();
                }}
              >
                <span className={s.mapRowName}>{p.label}</span>
                <span className={s.mapRowWhere}>
                  {p.region} · {p.country}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {view.level !== "world" && (
          <div className={s.nextStop}>
            <span className={s.handLg}>
              rien ne t'oblige à rester : le monde tient sur une feuille pliée.
            </span>
            <Tag onClick={() => setView({ level: "world" })}>Revenir au monde</Tag>
          </div>
        )}
      </section>
    </main>
  );
}
