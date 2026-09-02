import { Button, ExplorerBadge, Input, RecipeCard, Stamp } from "@atlas-gourmand/ui";
import { Clock, Search } from "lucide-react";
import { Icon } from "../icons";
import { countries, recipes } from "./data";
import type { ScreenId } from "./Header";
import s from "./site.module.css";

export function Home({ openRecipe, go }: { openRecipe: () => void; go: (s: ScreenId) => void }) {
  return (
    <main className={s.container}>
      <section className={s.hero}>
        <div>
          <div className={s.heroKicker}>escale n°12 — Hanoï, un matin de brume…</div>
          <h1 className={s.heroTitle}>Embarque pour un tour du monde en casseroles.</h1>
          <p className={s.heroLead}>
            Des recettes récoltées sur la route, racontées comme elles ont été goûtées — et un
            tampon dans ton passeport à chaque plat réussi.
          </p>
          <div className={s.heroSearch}>
            <Input
              icon={<Icon icon={Search} />}
              placeholder="Un plat, un pays, une envie…"
              style={{ flex: "1 1 200px", minWidth: 0 }}
            />
            <Button onClick={() => go("search")}>Explorer</Button>
          </div>
          <div className={s.heroStats}>132 recettes · 24 pays · 6 continents</div>
        </div>
        <div className={s.heroArt}>
          <div className={s.sketch}>
            <span className={s.sketchNote}>[croquis : street food, marché de Hàng Bè]</span>
          </div>
          <span className={s.heroStampA}>
            <Stamp country="Việt Nam" region="Hanoï" size={136} tilt={-6} />
          </span>
          <span className={s.heroStampB}>
            <Stamp shape="rect" ink="blue" country="Mexique" region="Puebla" size={150} tilt={3} />
          </span>
        </div>
      </section>

      <section className={s.section}>
        <div className={s.sectionHead}>
          <h2 className={s.h2}>Dernières escales</h2>
          <span className={s.hand}>fraîchement tamponnées</span>
        </div>
        <div className={s.cardGrid}>
          {recipes.slice(0, 3).map((r) => (
            <RecipeCard
              key={r.id}
              {...r}
              imageNote={r.sketch}
              timeIcon={<Icon icon={Clock} size={14} />}
              onClick={openRecipe}
            />
          ))}
        </div>
      </section>

      <section className={s.section}>
        <div className={s.resume}>
          <div className={s.resumeCopy}>
            <h2 className={s.resumeTitle}>Reprends ton passeport là où tu l'as laissé</h2>
            <p className={s.resumeLead}>4 pays tamponnés, 20 encore à goûter.</p>
            <Button variant="secondary" onClick={() => go("profile")}>
              Ouvrir ton carnet
            </Button>
          </div>
          <div className={s.badgeRow}>
            {countries.slice(0, 3).map((c) => (
              <ExplorerBadge key={c.country} {...c} />
            ))}
            <ExplorerBadge country="Pérou" explored={false} />
          </div>
        </div>
      </section>
    </main>
  );
}
