import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  AtlasMap,
  Link,
  lookupCountry,
  NativeNameText,
  prefersReducedMotion,
  shownNativeName,
  Tag,
  type AtlasView,
  type MapPlace,
} from "@atlas-gourmand/ui";
import { IconWorld } from "@tabler/icons-react";
import { Icon } from "../icons";
import { useHrefOf } from "../frame/Header";
import type { MapData } from "../slices/places";
import shared from "./page.module.css";
import s from "./map.module.css";

/**
 * The recipes the map's current level lets you see. A region is matched by its id first — the
 * same in every language —, by its name only when the view carries none.
 */
function atLevel(view: AtlasView, places: MapPlace[]) {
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

export interface MapScreenProps {
  data: MapData;
  /**
   * The map went down to a region — a detailed country's department included: the journal counts
   * it once (« Cartographe »). Absent, nothing is counted.
   */
  onRegion?: () => void;
  /** What the app writes into the page for a crawler, first in its `main` */
  structuredData?: ReactNode;
  /**
   * The view shown — the site's is its address's (`readMapView`). Absent, the page keeps its own,
   * for the visit, and opens on the world
   */
  view?: AtlasView;
  /** The map moved: the app writes the new view where it keeps it (the site, in its address) */
  onView?: (view: AtlasView) => void;
}

/**
 * The map's page: the folded map — world, continent, country, region; a detailed country down its
 * regions and departments — then the list of what the view holds, each row a link to its recipe.
 * A pin opens the rung below; at the last rung, a recipe's pin picks its row, which stands out and
 * comes into view. The view is the app's when it hands one (the site keeps it in the address,
 * `?view=s:FR-59`), the page's otherwise, for the visit: the page then opens on the world.
 */
export function MapScreen({
  data,
  onRegion,
  structuredData,
  view: viewProp,
  onView,
}: MapScreenProps) {
  const { t } = useTranslation("map");
  const hrefOf = useHrefOf();
  const { places } = data;
  const [own, setOwn] = useState<AtlasView>({ level: "world" });
  const view = viewProp ?? own;
  const setView = (next: AtlasView) => {
    if (viewProp === undefined) setOwn(next);
    onView?.(next);
  };
  const [picked, setPicked] = useState<string>();
  const list = atLevel(view, places);
  // A region, or a detailed country's last rung (its department): its pins are recipes.
  const lastRung = (v: AtlasView) =>
    v.level === "region" ||
    (v.level === "subdivision" && places.some((p) => p.subdivisions?.at(-1)?.id === v.subdivision));

  return (
    <main id="contenu" className={shared.container}>
      {structuredData}
      <header className={shared.pageHead}>
        <h1 className={shared.h1Page}>{t("head.title")}</h1>
        <p className={shared.lead}>{t("head.lead")}</p>
      </header>

      <AtlasMap
        places={places}
        view={view}
        onViewChange={(next) => {
          setView(next);
          // A detailed country's last rung, its department, is the map down to a region.
          if (lastRung(next)) onRegion?.();
          setPicked(undefined);
        }}
        selected={picked}
        onSelectPlace={(p) => {
          setPicked(p.id);
          document.getElementById(rowId(p.id))?.scrollIntoView({
            block: "nearest",
            behavior: prefersReducedMotion() ? "auto" : "smooth",
          });
        }}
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
              : lastRung(view)
                ? t("list.hintRegion")
                : t("list.hintDeeper")}
          </span>
        </div>
        <ul className={s.mapList}>
          {list.map((p) => (
            <li key={p.id}>
              <Link
                id={rowId(p.id)}
                className={s.mapRow}
                data-on={p.id === picked || undefined}
                // The row a pin picked is said, not only drawn.
                aria-current={p.id === picked || undefined}
                href={hrefOf({ screen: "recipe", id: p.id }, data.lang)}
              >
                <span className={s.mapRowName}>
                  <span lang={p.lang}>{p.label}</span>
                  {shownNativeName(p.label, p.native) && (
                    <span className={s.mapRowNative}>
                      <NativeNameText native={p.native!} />
                    </span>
                  )}
                </span>
                <span className={s.mapRowWhere}>
                  {p.region} · {p.country}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {view.level !== "world" && (
          <div className={s.nextStop}>
            <span className={shared.handLg}>{t("next.note")}</span>
            <Tag icon={<Icon icon={IconWorld} />} onClick={() => setView({ level: "world" })}>
              {t("next.world")}
            </Tag>
          </div>
        )}
      </section>
    </main>
  );
}

/** A row's anchor, which a recipe's pin brings into view. */
const rowId = (id: string) => `carte-${id}`;
