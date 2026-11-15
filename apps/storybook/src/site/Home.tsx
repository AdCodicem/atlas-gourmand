import {
  AtlasMap,
  Button,
  ExplorerBadge,
  Input,
  RecipeCard,
  Section,
  Stamp,
} from "@atlas-gourmand/ui";
import { IconClock, IconSearch } from "@tabler/icons-react";
import { Icon } from "../icons";
import { countries, places, recipes } from "./data";
import type { ScreenId } from "./Header";
import { hrefOf } from "./routes";
import { homeStructuredData, StructuredData } from "./seo";
import s from "./site.module.css";

export function Home({
  go,
  isCooked,
}: {
  go: (s: ScreenId) => void;
  isCooked: (id: string) => boolean;
}) {
  return (
    <main className={s.container}>
      <StructuredData data={homeStructuredData()} />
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
              icon={<Icon icon={IconSearch} />}
              aria-label="Rechercher une recette"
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
            <Stamp countryCode="VN" country="Việt Nam" region="Hanoï" size={136} tilt={-6} />
          </span>
          <span className={s.heroStampB}>
            <Stamp
              shape="rect"
              ink="blue"
              countryCode="MX"
              country="Mexique"
              region="Puebla"
              size={150}
              tilt={3}
            />
          </span>
        </div>
      </section>

      <section className={s.section}>
        <div className={s.sectionHead}>
          <h2 className={s.h2}>Dernières escales</h2>
          <span className={s.hand}>fraîchement tamponnées</span>
        </div>
        <Section>
          <div className={s.cardGrid}>
            {recipes
              .filter((r) => !r.mother)
              .slice(0, 3)
              .map((r) => (
                <RecipeCard
                  key={r.id}
                  {...r}
                  imageNote={r.sketch}
                  cooked={isCooked(r.id)}
                  timeIcon={<Icon icon={IconClock} size={14} />}
                  href={hrefOf({ screen: "recipe", id: r.id })}
                />
              ))}
          </div>
        </Section>
      </section>

      <section className={s.section}>
        <div className={s.sectionHead}>
          <h2 className={s.h2}>D'où viennent les recettes</h2>
          <span className={s.hand}>déplie la carte</span>
        </div>
        <div className={s.homeMap}>
          {/* Read-only map: it is driven from the screen, which holds it on
              the whole world — the slightest gesture leads to the Map screen
              rather than zooming here. */}
          <AtlasMap
            places={places}
            view={{ level: "world" }}
            onViewChange={() => go("map")}
            onSelectPlace={() => go("map")}
            crumbs={false}
            maxPins={9}
            seed="home"
            label="Aperçu de la carte des recettes"
          />
          <div className={s.homeMapFoot}>
            <span className={s.handLg}>20 escales déjà tamponnées, et la page est grande.</span>
            <Button variant="secondary" size="sm" onClick={() => go("map")}>
              Ouvrir la carte
            </Button>
          </div>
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
              <ExplorerBadge key={c.countryCode} {...c} />
            ))}
            <ExplorerBadge countryCode="PE" country="Pérou" explored={false} />
          </div>
        </div>
      </section>
    </main>
  );
}
