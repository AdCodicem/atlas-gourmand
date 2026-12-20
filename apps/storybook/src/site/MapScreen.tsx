import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  AtlasMap,
  lookupCountry,
  NativeNameText,
  shownNativeName,
  Tag,
  type AtlasView,
} from "@atlas-gourmand/ui";
import { IconWorld } from "@tabler/icons-react";
import { Icon } from "../icons";
import type { DemoPlace } from "@atlas-gourmand/site/content";
import { useContent } from "./content";
import shared from "@atlas-gourmand/site/page.module.css";
import s from "./site.module.css";

/**
 * The recipes the map's current level lets you see. A region is matched by its id first — the
 * same in every language —, by its name only when the view carries none.
 */
function atLevel(view: AtlasView, places: DemoPlace[]) {
  return places.filter((p) => {
    if (view.level === "world") return true;
    const geo = lookupCountry(p.countryCode);
    if (view.level === "continent") return geo?.c === view.continent;
    if (p.countryCode.toLowerCase() !== view.countryCode?.toLowerCase()) return false;
    if (view.level === "country") return true;
    if (view.level === "subdivision")
      return p.subdivisions?.some((x) => x.id === view.subdivision) ?? false;
    return view.regionId !== undefined ? p.regionId === view.regionId : p.region === view.region;
  });
}

export function MapScreen({
  openRecipe,
  onRegion,
}: {
  openRecipe: (id?: string) => void;
  /** The map went down to a region — the journal counts it once (« Cartographe ») */
  onRegion?: () => void;
}) {
  const { t } = useTranslation("map");
  const { places } = useContent();
  const [view, setView] = useState<AtlasView>({ level: "world" });
  const [picked, setPicked] = useState<string>();
  const list = atLevel(view, places);

  return (
    <main className={shared.container}>
      <header className={s.pageHead}>
        <h1 className={s.h1Page}>{t("head.title")}</h1>
        <p className={s.lead}>{t("head.lead")}</p>
      </header>

      <AtlasMap
        places={places}
        view={view}
        onViewChange={(next) => {
          setView(next);
          // A detailed country's last rung, its department, is the map down to a region.
          if (
            next.level === "region" ||
            (next.level === "subdivision" &&
              places.some((p) => p.subdivisions?.at(-1)?.id === next.subdivision))
          )
            onRegion?.();
          setPicked(undefined);
        }}
        selected={picked}
        onSelectPlace={(p) => setPicked(p.id)}
        seed="journal-map"
        label={t("map.label")}
      />

      <section className={s.mapCatch}>
        <div className={shared.sectionHead}>
          <h2 className={shared.h2}>
            {view.level === "world"
              ? t("list.world", { count: list.length })
              : t("list.here", { count: list.length })}
          </h2>
          <span className={shared.hand}>
            {view.level === "world"
              ? t("list.hintWorld")
              : view.level === "region"
                ? t("list.hintRegion")
                : t("list.hintDeeper")}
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
                  if (p.id === picked) openRecipe(p.id);
                }}
              >
                <span className={s.mapRowName}>
                  {p.label}
                  {shownNativeName(p.label, p.native) && (
                    <span className={s.mapRowNative}>
                      <NativeNameText native={p.native!} />
                    </span>
                  )}
                </span>
                <span className={s.mapRowWhere}>
                  {p.region} · {p.country}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {view.level !== "world" && (
          <div className={s.nextStop}>
            <span className={s.handLg}>{t("next.note")}</span>
            <Tag icon={<Icon icon={IconWorld} />} onClick={() => setView({ level: "world" })}>
              {t("next.world")}
            </Tag>
          </div>
        )}
      </section>
    </main>
  );
}
