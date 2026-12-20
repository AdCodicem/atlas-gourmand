import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Breadcrumb,
  Button,
  ExplorerBadge,
  Link,
  RecipeCard,
  Section,
  Tag,
  WORLD_ZONES,
  zoneLabel,
} from "@atlas-gourmand/ui";
import { IconWorld } from "@tabler/icons-react";
import { Icon } from "../icons";
import { tagSign } from "@atlas-gourmand/site";
import shared from "@atlas-gourmand/site/page.module.css";
import { countryZone, DETAILED_COUNTRIES } from "@atlas-gourmand/site/content";
import { useContent, useDishSketch } from "./content";
import { useHref, type ScreenId } from "./routes";
import s from "./site.module.css";

export function Explore({ go }: { go: (s: ScreenId) => void }) {
  const { t } = useTranslation("explore");
  const { countries, locale, countryNames } = useContent();
  const href = useHref();
  // The aisles' culinary zones, as the search splits the world — only those the passport holds.
  const zones = WORLD_ZONES.filter((z) => countries.some((c) => countryZone[c.countryCode] === z));
  const [sel, setSel] = useState("all");
  const list = countries.filter((c) => sel === "all" || countryZone[c.countryCode] === sel);
  return (
    <main className={shared.container}>
      <header className={s.pageHead}>
        <h1 className={s.h1Page}>{t("head.title")}</h1>
        <p className={s.lead}>{t("head.lead")}</p>
      </header>
      <div className={s.chipRow} role="group" aria-label={t("zones.label")}>
        <Tag
          icon={<Icon icon={IconWorld} />}
          selected={sel === "all"}
          onClick={() => setSel("all")}
        >
          {t("zones.all")}
        </Tag>
        {zones.map((z) => (
          <Tag key={z} icon={tagSign(`z:${z}`)} selected={sel === z} onClick={() => setSel(z)}>
            {zoneLabel(z, locale)}
          </Tag>
        ))}
      </div>
      <section className={s.passport} aria-labelledby="passport-title">
        <h2 id="passport-title" className={shared.srOnly}>
          {t("passport.title")}
        </h2>
        <div className={s.badgeGrid}>
          {list.map((c) => (
            <ExplorerBadge
              key={c.countryCode}
              {...c}
              seed={c.regionId ?? c.countryCode}
              explored={!!c.count}
            />
          ))}
        </div>
      </section>
      {/* The countries the journal details, region by region (ADR 0016). */}
      <section className={shared.section} aria-labelledby="detailed-title">
        <h2 id="detailed-title" className={shared.h2}>
          {t("detailed.title")}
        </h2>
        <ul className={s.placeList}>
          {Object.keys(DETAILED_COUNTRIES).map((cc) => (
            <li key={cc}>
              <Link href={href({ screen: "place", id: cc })}>
                {t("detailed.country", { country: countryNames[cc] ?? cc })}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <div className={s.nextStop}>
        <span className={s.handLg}>{t("next.note")}</span>
        <Button variant="secondary" size="sm" onClick={() => go("search")}>
          {t("next.find")}
        </Button>
      </div>
    </main>
  );
}

/**
 * A place's explore page — a detailed country, one of its regions or departments (ADR 0016): where
 * it stands (the trail), the places one rung below that hold recipes, then its recipes. Its address
 * is hierarchical (`/fr/explorer/france/hauts-de-france/nord`); the site serves it with M05,
 * indexed once it holds a recipe.
 */
export function PlacePage({ id }: { id: string }) {
  const { t } = useTranslation("explore");
  const content = useContent();
  const { recipes, subdivisionNames, countryNames } = content;
  const href = useHref();
  const sketchOf = useDishSketch();
  const cc = id.slice(0, 2);
  const country = DETAILED_COUNTRIES[cc];
  const nameOf = (code: string) =>
    code === cc ? (countryNames[cc] ?? cc) : (subdivisionNames[code] ?? code);
  // The place and those above it, the country first.
  const path: string[] = [];
  for (
    let code: string | undefined = id;
    code && code !== cc;
    code = country?.subdivisions.find((x) => x.id === code)?.parent
  )
    path.unshift(code);
  const inside = recipes.filter((r) =>
    id === cc ? r.countryCode === cc : r.subdivisions?.some((x) => x.id === id),
  );
  const below = (country?.subdivisions ?? []).filter((x) =>
    id === cc ? !x.parent : x.parent === id,
  );
  const held = below
    .map((x) => ({
      id: x.id,
      count: inside.filter((r) => r.subdivisions?.some((y) => y.id === x.id)).length,
    }))
    .filter((x) => x.count > 0)
    .sort((a, b) => nameOf(a.id).localeCompare(nameOf(b.id), content.lang));
  const rung = id === cc ? "regions" : below.length > 0 ? "departments" : undefined;

  return (
    <main className={shared.container}>
      <Breadcrumb
        className={shared.crumbs}
        items={[
          { label: t("place.explore"), href: href({ screen: "explore" }) },
          ...[cc, ...path].map((code, i, all) =>
            i === all.length - 1
              ? { label: nameOf(code) }
              : { label: nameOf(code), href: href({ screen: "place", id: code }) },
          ),
        ]}
      />
      <header className={s.pageHead}>
        <h1 className={s.h1Page}>{nameOf(id)}</h1>
        <p className={s.lead}>
          {inside.length > 0 ? t("place.lead", { count: inside.length }) : t("place.empty")}
        </p>
      </header>
      {rung && held.length > 0 && (
        <section className={shared.section} aria-labelledby="place-below">
          <h2 id="place-below" className={shared.h2}>
            {t(`place.${rung}`)}
          </h2>
          <ul className={s.placeList}>
            {held.map((x) => (
              <li key={x.id}>
                <Link href={href({ screen: "place", id: x.id })}>{nameOf(x.id)}</Link>{" "}
                <span className={s.placeCount}>{t("place.count", { count: x.count })}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {inside.length > 0 && (
        <section className={shared.section} aria-labelledby="place-recipes">
          <h2 id="place-recipes" className={shared.h2}>
            {t("place.recipes")}
          </h2>
          <Section>
            <div className={shared.cardGrid}>
              {inside.map((r) => (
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
                  {...sketchOf(r.id)}
                  imageNote={r.sketch}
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
