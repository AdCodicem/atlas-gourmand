import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Breadcrumb, ExplorerBadge, Link, RecipeCard, Section, Tag } from "@atlas-gourmand/ui";
import { IconWorld } from "@tabler/icons-react";
import { Icon } from "../icons";
import { useHrefOf } from "../frame/Header";
import { tagSign } from "../signs/facetIcons";
import type { ExploreData, PlaceData } from "../slices/places";
import { placeTrail } from "../slices/trail";
import shared from "./page.module.css";
import s from "./explore.module.css";

export interface ExploreProps {
  data: ExploreData;
  /**
   * Whether the reader stamped a recipe: a badge is explored, with its count, once one of its
   * country's recipes is — absent (a page read before the journal), every badge waits « à explorer »
   */
  isCooked?: (id: string) => boolean;
  /** What the app writes into the page for a crawler, first in its `main` */
  structuredData?: ReactNode;
}

/**
 * The explore page: the culinary zones the passport holds (« Tous » first), the passport — one
 * badge per country holding a published recipe, in its newest recipe's ink and shape, explored
 * once the reader stamped one of them — and « Région par région », the detailed countries that
 * have a place page. Nothing written by hand stands for what the reader hasn't cooked.
 */
export function Explore({ data, isCooked, structuredData }: ExploreProps) {
  const { t } = useTranslation("explore");
  const hrefOf = useHrefOf();
  const [sel, setSel] = useState("all");
  const list = data.badges.filter((b) => sel === "all" || b.zone === sel);
  return (
    <main id="contenu" className={shared.container}>
      {structuredData}
      <header className={shared.pageHead}>
        <h1 className={shared.h1Page}>{t("head.title")}</h1>
        <p className={shared.lead}>{t("head.lead")}</p>
      </header>
      <div className={s.chipRow} role="group" aria-label={t("zones.label")}>
        <Tag
          icon={<Icon icon={IconWorld} />}
          selected={sel === "all"}
          onClick={() => setSel("all")}
        >
          {t("zones.all")}
        </Tag>
        {data.zones.map((z) => (
          <Tag
            key={z.id}
            icon={tagSign(`z:${z.id}`)}
            selected={sel === z.id}
            onClick={() => setSel(z.id)}
          >
            {z.label}
          </Tag>
        ))}
      </div>
      <section className={s.passport} aria-labelledby="passport-title">
        <h2 id="passport-title" className={shared.srOnly}>
          {t("passport.title")}
        </h2>
        <div className={s.badgeGrid}>
          {list.map((b) => {
            const count = isCooked ? b.recipes.filter(isCooked).length : 0;
            return (
              <ExplorerBadge
                key={b.countryCode}
                countryCode={b.countryCode}
                country={b.country}
                stamp={b.stamp}
                ink={b.ink}
                shape={b.shape}
                count={count}
                explored={count > 0}
                seed={b.countryCode}
              />
            );
          })}
        </div>
      </section>
      {/* The countries the journal details, region by region (ADR 0016). */}
      {data.detailed.length > 0 && (
        <section className={shared.section} aria-labelledby="detailed-title">
          <h2 id="detailed-title" className={shared.h2}>
            {t("detailed.title")}
          </h2>
          <ul className={s.placeList}>
            {data.detailed.map((c) => (
              <li key={c.id}>
                <Link href={hrefOf({ screen: "place", id: c.id }, data.lang)}>
                  {t("detailed.country", { country: c.name })}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}

export interface PlacePageProps {
  data: PlaceData;
  /** Whether the reader stamped a recipe — its card says « fait ! » by hand */
  isCooked?: (id: string) => boolean;
  /** What the app writes into the page for a crawler, first in its `main` */
  structuredData?: ReactNode;
}

/**
 * A place's page — a detailed country, one of its regions or departments (ADR 0016): where it
 * stands (the trail: home, Explorer, the country, the region, the department), the places one rung
 * below that hold recipes, then its recipes.
 */
export function PlacePage({ data, isCooked, structuredData }: PlacePageProps) {
  const { t } = useTranslation("explore");
  const hrefOf = useHrefOf();
  const href = (route: Parameters<typeof hrefOf>[0]) => hrefOf(route, data.lang);
  const count = data.recipes.length;
  return (
    <main id="contenu" className={shared.container}>
      {structuredData}
      <Breadcrumb
        className={shared.crumbs}
        items={placeTrail(data).map((step) => ({
          label: step.label,
          ...(step.route && { href: href(step.route) }),
        }))}
      />
      <header className={shared.pageHead}>
        <h1 className={shared.h1Page}>{data.name}</h1>
        <p className={shared.lead}>{count > 0 ? t("place.lead", { count }) : t("place.empty")}</p>
      </header>
      {data.below && (
        <section className={shared.section} aria-labelledby="place-below">
          <h2 id="place-below" className={shared.h2}>
            {t(`place.${data.below.rung}`)}
          </h2>
          <ul className={s.placeList}>
            {data.below.places.map((x) => (
              <li key={x.id}>
                <Link href={href({ screen: "place", id: x.id })}>{x.name}</Link>{" "}
                <span className={s.placeCount}>{t("place.count", { count: x.count })}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {count > 0 && (
        <section className={shared.section} aria-labelledby="place-recipes">
          <h2 id="place-recipes" className={shared.h2}>
            {t("place.recipes")}
          </h2>
          <Section>
            <div className={shared.cardGrid}>
              {data.recipes.map((r) => (
                <RecipeCard
                  key={r.id}
                  title={r.title}
                  lang={r.lang}
                  native={r.native}
                  stamp={r.stamp}
                  subtitle={r.subtitle}
                  countryCode={r.countryCode}
                  country={r.country}
                  region={r.region}
                  ink={r.ink}
                  stampShape={r.stampShape}
                  image={r.image}
                  imageAlt={r.imageAlt}
                  imageNote={r.sketch}
                  cooked={isCooked?.(r.id)}
                  href={href({ screen: "recipe", id: r.id })}
                  seed={r.id}
                />
              ))}
            </div>
          </Section>
        </section>
      )}
    </main>
  );
}
