import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { RecipeCard, Section, Stamp } from "@atlas-gourmand/ui";
import { IconClock } from "@tabler/icons-react";
import { Icon } from "../icons";
import { useHrefOf } from "../frame/Header";
import { signedTags } from "../signs/facetIcons";
import type { HomeData } from "../slices/home";
import shared from "./page.module.css";
import s from "./home.module.css";

/**
 * The home page: the hero — the pitch, the explorer's sketch with two stamps laid across it —,
 * then « Dernières escales », the latest recipes. It reads its slice (`homeData`) and nothing
 * else of the content.
 *
 * What the site doesn't have yet comes from the app, through slots: absent, nothing is drawn and
 * no room is kept — the real site has none of them until their milestones, the mockup all three.
 */
export interface HomeProps {
  data: HomeData;
  /** Whether the reader stamped a recipe — its card says « cuisinée » by hand */
  isCooked?: (id: string) => boolean;
  /** A card's ribbon, keeping the recipe among the favorites — none when absent */
  favoriteOf?: (id: string) => { favorite?: boolean; onFavorite?: () => void };
  /** The search under the hero's lead: a field and its button, laid out on one line when they fit */
  search?: ReactNode;
  /** A section after « Dernières escales » (the mockup's map) */
  map?: ReactNode;
  /** A section after it (the mockup's journal) */
  journal?: ReactNode;
  /** What the app writes into the page for a crawler, first in its `main` (the mockup's structured data) */
  structuredData?: ReactNode;
}

export function Home({
  data,
  isCooked,
  favoriteOf,
  search,
  map,
  journal,
  structuredData,
}: HomeProps) {
  const { t } = useTranslation("home");
  const hrefOf = useHrefOf();
  const [vn, mx] = data.stamps;
  return (
    <main id="contenu" className={shared.container}>
      {structuredData}
      <section className={s.hero}>
        <div>
          <div className={s.heroKicker}>{t("hero.kicker")}</div>
          <h1 className={s.heroTitle}>{t("hero.title")}</h1>
          <p className={s.heroLead}>{t("hero.lead")}</p>
          {search && <div className={s.heroSearch}>{search}</div>}
          <div className={s.heroStats}>
            {t("hero.stats", {
              recipes: t("hero.recipes", { count: data.figures.recipes }),
              countries: t("hero.countries", { count: data.figures.countries }),
              continents: t("hero.continents", { count: data.figures.continents }),
            })}
          </div>
        </div>
        <div className={s.heroArt}>
          <div className={s.sketch}>
            <span className={s.sketchNote}>{t("hero.sketch")}</span>
          </div>
          {/* Two places, not two recipes: each stamp grows from its region's id. */}
          <span className={s.heroStampA}>
            <Stamp
              countryCode={vn.countryCode}
              country={vn.country}
              region={vn.region}
              {...vn.print}
              readAs={{ country: vn.country, region: vn.region }}
              seed={vn.regionId ?? vn.countryCode}
              size={136}
              tilt={-6}
            />
          </span>
          <span className={s.heroStampB}>
            <Stamp
              shape="rect"
              ink="blue"
              countryCode={mx.countryCode}
              country={mx.country}
              region={mx.region}
              {...mx.print}
              readAs={{ country: mx.country, region: mx.region }}
              seed={mx.regionId ?? mx.countryCode}
              size={150}
              tilt={3}
            />
          </span>
        </div>
      </section>

      <section className={shared.section}>
        <div className={shared.sectionHead}>
          <h2 className={shared.h2}>{t("latest.title")}</h2>
          <span className={shared.hand}>{t("latest.note")}</span>
        </div>
        <Section>
          <div className={shared.cardGrid}>
            {data.latest.map((r) => (
              <RecipeCard
                key={r.id}
                {...r}
                tags={signedTags(r.tags)}
                seed={r.id}
                imageNote={r.sketch}
                cooked={isCooked?.(r.id)}
                timeIcon={<Icon icon={IconClock} size={14} />}
                href={hrefOf({ screen: "recipe", id: r.id }, data.lang)}
                {...favoriteOf?.(r.id)}
              />
            ))}
          </div>
        </Section>
      </section>

      {map}
      {journal}
    </main>
  );
}
