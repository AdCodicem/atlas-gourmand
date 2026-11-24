import { useTranslation } from "react-i18next";
import {
  AtlasMap,
  Button,
  countryLabel,
  ExplorerBadge,
  Input,
  RecipeCard,
  Section,
  Stamp,
} from "@atlas-gourmand/ui";
import { IconClock, IconSearch } from "@tabler/icons-react";
import { Icon } from "../icons";
import { useContent } from "./content";
import type { DemoCountry } from "./data";
import type { ScreenId } from "./Header";
import { useHref } from "./routes";
import { homeStructuredData, StructuredData } from "./seo";
import { stampPrint } from "./origins";
import { useFavoriteProps } from "./journalContext";
import { useDishSketch } from "./dishSketches";
import s from "./site.module.css";

export function Home({
  go,
  isCooked,
}: {
  go: (s: ScreenId) => void;
  isCooked: (id: string) => boolean;
}) {
  const { t } = useTranslation("home");
  const { countries, places, recipes, locale } = useContent();
  const sketchOf = useDishSketch();
  const href = useHref();
  const favoriteOf = useFavoriteProps();
  /** A country of the passport, by its code — its name and its region in the reader's words. */
  const passport = (cc: string): DemoCountry =>
    countries.find((c) => c.countryCode === cc) ?? {
      countryCode: cc,
      country: countryLabel(cc, locale),
    };
  const vn = passport("VN");
  const mx = passport("MX");
  return (
    <main className={s.container}>
      <StructuredData data={homeStructuredData(locale)} route={{ screen: "home" }} />
      <section className={s.hero}>
        <div>
          <div className={s.heroKicker}>{t("hero.kicker")}</div>
          <h1 className={s.heroTitle}>{t("hero.title")}</h1>
          <p className={s.heroLead}>{t("hero.lead")}</p>
          <div className={s.heroSearch}>
            <Input
              icon={<Icon icon={IconSearch} />}
              aria-label={t("hero.searchLabel")}
              placeholder={t("hero.searchPlaceholder")}
              style={{ flex: "1 1 200px", minWidth: 0 }}
            />
            <Button onClick={() => go("search")}>{t("hero.explore")}</Button>
          </div>
          <div className={s.heroStats}>{t("hero.stats")}</div>
        </div>
        <div className={s.heroArt}>
          <div className={s.sketch}>
            <span className={s.sketchNote}>{t("hero.sketch")}</span>
          </div>
          {/* Two places, not two recipes: each stamp grows from its region's id. */}
          <span className={s.heroStampA}>
            <Stamp
              countryCode="VN"
              country={vn.country}
              region={vn.region}
              {...stampPrint("VN", vn.regionId)}
              readAs={{ country: vn.country, region: vn.region }}
              seed={vn.regionId ?? "VN"}
              size={136}
              tilt={-6}
            />
          </span>
          <span className={s.heroStampB}>
            <Stamp
              shape="rect"
              ink="blue"
              countryCode="MX"
              country={mx.country}
              region={mx.region}
              {...stampPrint("MX", mx.regionId)}
              readAs={{ country: mx.country, region: mx.region }}
              seed={mx.regionId ?? "MX"}
              size={150}
              tilt={3}
            />
          </span>
        </div>
      </section>

      <section className={s.section}>
        <div className={s.sectionHead}>
          <h2 className={s.h2}>{t("latest.title")}</h2>
          <span className={s.hand}>{t("latest.note")}</span>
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
                  seed={r.id}
                  {...sketchOf(r.id)}
                  imageNote={r.sketch}
                  cooked={isCooked(r.id)}
                  timeIcon={<Icon icon={IconClock} size={14} />}
                  href={href({ screen: "recipe", id: r.id })}
                  {...favoriteOf(r.id)}
                />
              ))}
          </div>
        </Section>
      </section>

      <section className={s.section}>
        <div className={s.sectionHead}>
          <h2 className={s.h2}>{t("map.title")}</h2>
          <span className={s.hand}>{t("map.note")}</span>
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
            label={t("map.label")}
          />
          <div className={s.homeMapFoot}>
            <span className={s.handLg}>{t("map.foot")}</span>
            <Button variant="secondary" size="sm" onClick={() => go("map")}>
              {t("map.open")}
            </Button>
          </div>
        </div>
      </section>

      <section className={s.section}>
        <div className={s.resume}>
          <div className={s.resumeCopy}>
            <h2 className={s.resumeTitle}>{t("resume.title")}</h2>
            <p className={s.resumeLead}>{t("resume.lead")}</p>
            <Button variant="secondary" onClick={() => go("profile")}>
              {t("resume.open")}
            </Button>
          </div>
          <div className={s.badgeRow}>
            {countries.slice(0, 3).map((c) => (
              <ExplorerBadge key={c.countryCode} {...c} seed={c.regionId ?? c.countryCode} />
            ))}
            <ExplorerBadge {...passport("PE")} seed="PE" explored={false} />
          </div>
        </div>
      </section>
    </main>
  );
}
