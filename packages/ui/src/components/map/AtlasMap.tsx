import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { NativeNameText, shownNativeName, type NativeName } from "../core/nativeName";
import styles from "./AtlasMap.module.css";
import {
  cameraOf,
  CompassRose,
  fitBox,
  foldVars,
  INK_CLASS,
  MapCanvas,
  pinAngle,
  PinMark,
  sheetStyles,
  Wear,
  type MapArea,
  type MapInk,
  type MapWear,
} from "./sheet";
import { type CountrySubdivisions } from "./subdivisions";
import { continentView, countryLabel, type ContinentId, type WorldCountry } from "./geo";
import { useSubdivisions, useWorldMap } from "./mapData";
import { boxOfPoints, padBox, project, WORLD_VIEW, type Box } from "./projection";
import { useUiTranslation } from "../../i18n/i18n";

export type MapLevel = "world" | "continent" | "country" | "subdivision" | "region";
export type { MapInk, MapWear };

/** A recipe placed on the map. */
export interface MapPlace {
  /** Stable identifier — the recipe's */
  id: string;
  /** What the label carries: the dish's name, or the place's */
  label: string;
  /** BCP 47 language of `label` when it isn't the reader's (« lo-Latn » for Laab ngua) */
  lang?: string;
  /**
   * The dish's name in its own language — written under the label, by hand too, where the pin
   * stands for that one recipe and the label names it otherwise (« 비빔밥 · bibimbap »)
   */
  native?: NativeName;
  /** Latitude in decimal degrees (north positive) */
  lat: number;
  /** Longitude in decimal degrees (east positive) */
  lon: number;
  /** The country's identity: ISO 3166-1 alpha-2 code, any case (« VN ») */
  countryCode: string;
  /**
   * Country as displayed, in the reader's language — « Viêt Nam », « Grèce ».
   * Default: the dataset's name (`countryLabel`)
   */
  country?: string;
  /** Region or city — the map's last level, as displayed in the reading language (« Hanoï ») */
  region?: string;
  /**
   * The region's identity, an English ASCII key (« hanoi », « fez ») — what the map groups and
   * navigates by when given, so a view survives a change of language; without it, the region's
   * name is its key. Give it to every place of a region, or none.
   */
  regionId?: string;
  /**
   * Where the place lies in a detailed country (`@atlas-gourmand/ui/subdivisions`), from the top
   * rung down — its region, then its department: `[{ id: "FR-HDF", name: "Hauts-de-France" },
   * { id: "FR-59", name: "Nord" }]`, ISO 3166-2 codes, names in the reader's language. Given, the
   * map walks country › region › department › recipes instead of country › `region` › recipes.
   */
  subdivisions?: ReadonlyArray<{ id: string; name: string }>;
  /**
   * The place's terroir, when it is an area rather than a town (the Avesnois, the Isan): 8 to 16
   * points in degrees, `[lon, lat]`, drawn around it — washed in the pin's ink from the country's
   * rung down.
   */
  terroir?: MapArea["points"];
  /** Pin ink — default: the brand accent */
  ink?: MapInk;
  /**
   * Features the recipe: a clip holds its photo above the pin. The image URL,
   * or `true` for the striped placeholder in the meantime. The vignette only
   * appears at the levels where the pin stands for that one recipe — at
   * whole-world level, a pin stands for a whole country.
   */
  photo?: string | boolean;
  /** Forced hanging angle, in degrees — otherwise the seed decides (±8°) */
  angle?: number;
}

/** Where the map sits in the World › Continent › Country › Region hierarchy. */
export interface AtlasView {
  level: MapLevel;
  continent?: ContinentId;
  /** ISO 3166-1 alpha-2 code of the country, any case */
  countryCode?: string;
  /** Region, as written by the `places` */
  region?: string;
  /**
   * The subdivision in view, by ISO 3166-2 code (« FR-HDF », then « FR-59 »), at the
   * `subdivision` level — one of the places' `subdivisions`
   */
  subdivision?: string;
  /**
   * The region's `regionId`, as the `places` carry it — matched first when both the view and the
   * places have one, so `{ level: "region", regionId: "hanoi" }` opens Hanoi in any language.
   * The map writes both in the views it emits.
   */
  regionId?: string;
}

/** Whether a place stands in the view's region: by id when both carry one, by name otherwise. */
function inRegion(place: MapPlace, view: AtlasView): boolean {
  if (view.regionId !== undefined && place.regionId !== undefined)
    return place.regionId === view.regionId;
  return view.region !== undefined && place.region === view.region;
}

/** Where `code` stands in a place's subdivisions, or −1. */
const depthIn = (place: MapPlace, code: string | undefined) =>
  code === undefined ? -1 : (place.subdivisions ?? []).findIndex((s) => s.id === code);

/**
 * The journal's world map — the road map you unfold on the table to find
 * where the recipes come from. Each click takes you down one rung: the whole
 * world, a continent, a country, a region. A detailed country — France, with
 * `@atlas-gourmand/ui/subdivisions` — goes down its own rungs instead, its
 * region then its department, their boundaries drawn at every one; a recipe's
 * terroir is washed in its ink from the country's rung down. Recipes are planted at their real
 * coordinates; those that overlap at the current scale make a single pin,
 * which a click unfolds at the next level.
 *
 * The geography (234 countries and overseas regions, Natural Earth borders) is only loaded if the
 * app imports `@atlas-gourmand/ui/world-map` — without it the map shrinks to
 * its grid, and the pins stay accurate.
 *
 * The component can be driven both ways: left to itself it navigates on its
 * own (`defaultView`), or the screen takes the helm (`view` + `onViewChange`).
 * @startingPoint section="Map" subtitle="Folded world map, four zoom levels, pinned recipes" viewport="1000x680"
 */
export interface AtlasMapProps {
  /** The recipes to pin */
  places?: MapPlace[];
  /** Current view — switches the component to controlled mode */
  view?: AtlasView;
  /** Initial view in uncontrolled mode — default: the whole world */
  defaultView?: AtlasView;
  /** Called on every level change, in both modes */
  onViewChange?: (view: AtlasView) => void;
  /** Called when a pin is chosen at the last level of the hierarchy */
  onSelectPlace?: (place: MapPlace) => void;
  /** Id of the featured recipe */
  selected?: string;
  /**
   * Maximum number of pins shown — the first ones in the list win.
   * Default 16: at world level a pin stands for a country, and a country
   * without a pin can then only be reached by clicking its silhouette.
   */
  maxPins?: number;
  /** Labels at the end of the pins (default true — dropped automatically on a narrow map) */
  labels?: boolean;
  /** Built-in breadcrumb (default true) */
  crumbs?: boolean;
  /**
   * A map to look at, not to drive: its pins are drawn as marks rather than buttons, its countries
   * don't answer a click, and it carries no breadcrumb — the home page's map, on the world, beside
   * a link to the map's own page. `view` still decides what it frames.
   */
  readOnly?: boolean;
  /**
   * Paper wear: true/"light" (default), "heavy" (field map), false (brand
   * new). With light wear, a narrow sheet keeps the grain, the crumple and the
   * yellowing, but drops the folds.
   */
  wear?: MapWear;
  /** Starting aspect ratio of the sheet — then adjusted to its real size. Default 1.7 */
  ratio?: number;
  /**
   * A stable id the paper grows from — its folds and its crumple always fall in the same place.
   * Given, it is their only input, so the map is the same in every language; without it the
   * `label` seeds them (the default label as its French words, in every language). Each pin
   * leans by its place's `id`, never by a label.
   */
  seed?: string;
  /** Accessible label of the map — default « Carte des recettes » (the catalog's `atlasMap.label`) */
  label?: string;
  /** Free content laid in the bar, next to the breadcrumb */
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/** A pin: the rung of the hierarchy it opens, and what that rung holds. */
interface Cluster {
  key: string;
  /** The group's recipes, the most central one first */
  places: MapPlace[];
  /** Position in world space */
  at: [number, number];
  /** What the label announces: the country, the region, or the dish */
  label: string;
  /** The label's language, where it names the dish and the dish's name isn't the reader's */
  lang?: string;
  /** A click picks the recipe (the last rung), rather than going down one */
  picks: boolean;
  /** The dish's own name under the label — only where the pin stands for that one dish */
  native?: NativeName;
  /** Vignette held by the clip, if the pin stands for a single featured recipe */
  photo?: string | boolean;
}

/** What a pin is drawn as: a button to drive the map, a mark on a read-only one. */
const PIN_BUTTON = "button";
const PIN_MARK = "span";

/** Dimensions of the photo vignette, in pixels — the clip holds a small one. */
const PHOTO_W = 54;
const PHOTO_H = 42;

/**
 * What the paper grows from when neither `seed` nor `label` is given: the default label's French
 * words — a seed, never displayed —, so the map folds alike in every language, as it always has.
 */
const DEFAULT_PAPER = "Carte des recettes";

export function AtlasMap({
  places = [],
  view,
  defaultView,
  onViewChange,
  onSelectPlace,
  selected,
  maxPins = 16,
  labels = true,
  crumbs: crumbsProp = true,
  readOnly = false,
  wear = true,
  ratio: ratioProp = 1.7,
  seed,
  label: labelProp,
  children,
  className,
  style,
}: AtlasMapProps) {
  const { t, locale } = useUiTranslation();
  const label = labelProp ?? t("atlasMap.label");
  const crumbs = crumbsProp && !readOnly;
  const paper = seed ?? labelProp ?? DEFAULT_PAPER;
  const [inner, setInner] = useState<AtlasView>(defaultView ?? { level: "world" });
  const given = view ?? inner;

  const go = useCallback(
    (next: AtlasView) => {
      if (view === undefined) setInner(next);
      onViewChange?.(next);
    },
    [view, onViewChange],
  );

  /* The sheet measures its own aspect ratio: the CSS decides its shape, and
     changes it with the container's width. The framing follows. */
  const sheet = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 900, h: 900 / ratioProp });
  useEffect(() => {
    const el = sheet.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      if (el.clientHeight > 0) setSize({ w: el.clientWidth, h: el.clientHeight });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const ratio = size.w / size.h;

  /* Each recipe is tied once and for all to its country in the dataset: that
     key is what gets used everywhere afterwards — country tint, filtering by
     continent, framing. */
  const world = useWorldMap();
  // A view handed without its continent (one read from an address names its country alone) takes
  // its country's, once the outlines know it: the breadcrumb climbs through it.
  const current = useMemo(
    () =>
      given.continent || !given.countryCode
        ? given
        : { ...given, continent: world[given.countryCode.toLowerCase()]?.c },
    [given, world],
  );
  const tagged = useMemo(
    () =>
      places.map((place) => {
        const cc = place.countryCode.toLowerCase();
        return { place, cc, continent: world[cc]?.c };
      }),
    [places, world],
  );

  /* The journal's spelling wins: if a recipe names this country, that name is
     the one displayed, not the dataset's. */
  const nameOf = useCallback(
    (cc: string) =>
      tagged.find((g) => g.cc === cc.toLowerCase())?.place.country ??
      countryLabel(cc, locale, world),
    [tagged, locale, world],
  );

  const visited = useMemo(() => {
    const set = new Set<string>();
    for (const g of tagged) if (g.cc) set.add(g.cc);
    return set;
  }, [tagged]);

  const focusCode = current.countryCode?.toLowerCase();
  const focusCountry: WorldCountry | undefined = focusCode ? world[focusCode] : undefined;

  /* The recipes the current level lets you see. */
  const inView = useMemo(
    () =>
      tagged
        .filter(({ place, cc, continent }) => {
          if (current.level === "world") return true;
          if (current.level === "continent") return continent === current.continent;
          if (!focusCode || cc !== focusCode) return false;
          if (current.level === "subdivision") return depthIn(place, current.subdivision) >= 0;
          return current.level === "country" || inRegion(place, current);
        })
        .map((g) => g.place),
    [tagged, current, focusCode],
  );

  /* The detailed country in view, if any: its boundaries are drawn from its own rung down. */
  const inCountry =
    Boolean(focusCode) && current.level !== "world" && current.level !== "continent";
  const subdivisions = useSubdivisions(inCountry);
  const focusSubs: CountrySubdivisions | undefined =
    inCountry && focusCode ? subdivisions[focusCode] : undefined;

  /* Framing: the level's raw frame, widened to the sheet's aspect ratio. */
  const camera = useMemo(() => {
    let frame: Box = WORLD_VIEW;
    const sub = current.subdivision ? focusSubs?.u[current.subdivision] : undefined;
    if (current.level === "continent" && current.continent) {
      frame = continentView(current.continent);
    } else if (current.level === "country" && focusCountry) {
      frame = padBox(focusCountry.b, 0.16);
    } else if (current.level === "subdivision" && sub) {
      // A subdivision is framed whole, never tighter than a sixth of its country: a department
      // around Paris would otherwise fill the sheet with three streets of a 1:50m coast.
      const min = (focusCountry?.b[2] ?? 20) / 6;
      const [x, y, w, h] = sub.b;
      frame = padBox(
        boxOfPoints(
          [
            [x, y],
            [x + w, y + h],
          ],
          min,
        ),
        0.18,
      );
    } else if (current.level === "region" || current.level === "subdivision") {
      // A region has no border here: its frame is its recipes. The minimum
      // window is close to half the country, not just enough to hold the pins:
      // two addresses in the same city would fit on a postage stamp, and the
      // map would show nothing there but a flat fill — at that scale the
      // coastline has used up all the detail that was kept of it.
      const min = Math.max(6, (focusCountry?.b[2] ?? 20) * 0.45);
      frame = padBox(
        boxOfPoints(
          inView.map((p) => project(p.lon, p.lat)),
          min,
        ),
        0.3,
      );
    }
    return cameraOf(fitBox(WORLD_VIEW, ratio), fitBox(frame, ratio));
  }, [current, focusCountry, focusSubs, inView, ratio]);

  /* The terroirs of the country in view, washed in their recipe's ink. */
  const washes = useMemo((): MapArea[] => {
    if (!focusCode || current.level === "world" || current.level === "continent") return [];
    const seen = new Set<string>();
    return tagged.flatMap(({ place, cc }) => {
      if (cc !== focusCode || !place.terroir) return [];
      const id = place.regionId ?? place.region ?? place.id;
      if (seen.has(id)) return [];
      seen.add(id);
      return [
        {
          id,
          label: place.region ?? place.label,
          ink: place.ink ?? "red",
          points: place.terroir,
          deep: true,
        },
      ];
    });
  }, [tagged, focusCode, current.level]);

  /* One pin per rung of the hierarchy, not per recipe: the world and the
     continents pin countries, a country pins its regions, and only a region
     pins its recipes. The label therefore always names what a click will
     open, and two recipes from Hanoï don't plant two pushpins on top of each
     other. */
  const pins = useMemo(() => {
    const groups = new Map<string, MapPlace[]>();
    /** The subdivision a place's pin stands for at this rung, if it stands for one. */
    const subOf = (p: MapPlace) =>
      current.level === "country"
        ? p.subdivisions?.[0]
        : current.level === "subdivision"
          ? p.subdivisions?.[depthIn(p, current.subdivision) + 1]
          : undefined;
    for (const p of inView) {
      const sub = subOf(p);
      const key = sub
        ? `s:${sub.id}`
        : current.level === "region" || current.level === "subdivision"
          ? p.id
          : current.level === "country"
            ? (p.regionId ?? p.region ?? p.id)
            : p.countryCode.toLowerCase();
      const g = groups.get(key);
      if (g) g.push(p);
      else groups.set(key, [p]);
    }

    const out: Cluster[] = [];
    for (const [key, group] of groups) {
      const pts = group.map((p) => project(p.lon, p.lat));
      // The group sits on the most central of its recipes — a real place,
      // never an average that could fall in the middle of the sea.
      const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
      const my = pts.reduce((s, p) => s + p[1], 0) / pts.length;
      let best = 0;
      for (let i = 1; i < pts.length; i++) {
        if (
          Math.hypot(pts[i][0] - mx, pts[i][1] - my) <
          Math.hypot(pts[best][0] - mx, pts[best][1] - my)
        )
          best = i;
      }
      const at = pts[best];
      const [x, y] = camera.toSheet(at);
      // Off the sheet: the framing moved out from under the pin. No point
      // pinning it to the edge — the count in the bar accounts for it.
      if (x < -2 || x > 102 || y < -2 || y > 102) continue;
      const first = group[best];
      const sub = subOf(first);
      const atRecipe = !sub && (current.level === "region" || current.level === "subdivision");
      out.push({
        key,
        places: [first, ...group.filter((p) => p !== first)],
        at,
        label: sub
          ? sub.name
          : atRecipe
            ? first.label
            : current.level === "country"
              ? (first.region ?? first.label)
              : nameOf(first.countryCode),
        lang: atRecipe ? first.lang : undefined,
        picks: atRecipe,
        native:
          atRecipe && group.length === 1 ? shownNativeName(first.label, first.native) : undefined,
        // A photo only shows if the pin stands for that very recipe: at world
        // and continent level a pin stands for a whole country, and the photo
        // would lie about what a click will open.
        photo:
          group.length === 1 && current.level !== "world" && current.level !== "continent"
            ? first.photo
            : undefined,
      });
    }
    return out.slice(0, Math.max(0, maxPins));
  }, [inView, camera, current.level, current.subdivision, maxPins, nameOf]);

  /* Label placement: labels sit beside their pin, and shift vertically as
     long as they overlap another one. Those that find no room are dropped —
     the pin itself stays. */
  const laid = useMemo(() => {
    const taken: Array<[number, number, number, number]> = [];
    const marks: Array<[number, number]> = [];
    const step = (24 / size.h) * 100;

    // Positions first, and only then the labels: a photo vignette takes up the
    // paper above its pin, and the other labels must be able to avoid it —
    // even those that come before it.
    const placed = pins.map((pin) => {
      const [x0, y] = camera.toSheet(pin.at);
      let x = x0;
      // Two addresses on the same street land on the same pixel: the second
      // one moves aside a hair to stay clickable. At that scale the offset is
      // worth a few hundred meters — less than the length of the sidewalk.
      const stack = marks.filter(([mx, my]) => Math.abs(mx - x) < 1.3 && Math.abs(my - y) < 1.3);
      if (stack.length) {
        x += (((stack.length % 2 ? 1 : -1) * Math.ceil(stack.length / 2) * 11) / size.w) * 100;
      }
      marks.push([x, y]);
      return { pin, x, y };
    });

    for (const { pin, x, y } of placed) {
      if (!pin.photo) continue;
      taken.push([
        x - (PHOTO_W / 2 / size.w) * 100,
        y - ((24 + PHOTO_H) / size.h) * 100,
        (PHOTO_W / size.w) * 100,
        (PHOTO_H / size.h) * 100,
      ]);
    }

    return placed.map(({ pin, x, y }) => {
      const side: "left" | "right" = x > 58 ? "left" : "right";
      // A dish's own name adds a line under the label.
      const hPct = ((pin.native ? 40 : 24) / size.h) * 100;
      const text = pin.label.length + (pin.places.length > 1 ? 3 : 0);
      // Estimated width: measuring it would cost a layout round trip per pin,
      // for a placement that only needs an order of magnitude.
      const wPct = (Math.min(text * 7.4 + 20, 132) / size.w) * 100;
      const top0 = y - (30 / size.h) * 100;
      const left = side === "right" ? x + (15 / size.w) * 100 : x - (15 / size.w) * 100 - wPct;
      let dy = 0;
      let free = false;
      for (const d of [0, -1, 1, -2, 2, -3, 3]) {
        const top = top0 + d * step;
        const hit = taken.some(
          ([l, t, w, h]) => left < l + w && left + wPct > l && top < t + h && top + hPct > t,
        );
        if (!hit) {
          dy = -d * 24; // positive = the label was moved up
          free = true;
          taken.push([left, top, wPct, hPct]);
          break;
        }
      }
      return { ...pin, x, y, side, dy, showLabel: labels && free };
    });
  }, [pins, camera, size, labels]);

  const hidden = inView.length - laid.reduce((n, p) => n + p.places.length, 0);

  /** The next rung for a given recipe, or nothing if we're at the bottom. */
  const deeper = useCallback(
    (place: MapPlace): AtlasView | undefined => {
      if (current.level === "world") {
        const continent = tagged.find((g) => g.place.id === place.id)?.continent;
        return continent ? { level: "continent", continent } : undefined;
      }
      if (current.level === "continent") {
        return { level: "country", continent: current.continent, countryCode: place.countryCode };
      }
      const next =
        current.level === "country"
          ? place.subdivisions?.[0]
          : current.level === "subdivision"
            ? place.subdivisions?.[depthIn(place, current.subdivision) + 1]
            : undefined;
      if (next) {
        return {
          level: "subdivision",
          continent: current.continent,
          countryCode: place.countryCode,
          subdivision: next.id,
        };
      }
      if (current.level === "country" && place.region) {
        return {
          level: "region",
          continent: current.continent,
          countryCode: place.countryCode,
          region: place.region,
          ...(place.regionId !== undefined && { regionId: place.regionId }),
        };
      }
      return undefined;
    },
    [tagged, current],
  );

  const onPin = (cluster: Cluster) => {
    // A click goes down one rung as long as there is one left; at the bottom of
    // the hierarchy, it picks the recipe.
    const next = deeper(cluster.places[0]);
    if (next) go(next);
    else onSelectPlace?.(cluster.places[0]);
  };

  const onCountry = (cc: string) => {
    const c = world[cc];
    if (!c) return;
    if (current.level === "world") return go({ level: "continent", continent: c.c });
    go({ level: "country", continent: c.c, countryCode: cc });
  };

  /* Breadcrumb — every rung passed stays clickable to go back up. */
  const trail: Array<{ label: string; view: AtlasView }> = [
    { label: t("atlasMap.world"), view: { level: "world" } },
  ];
  if (current.continent) {
    trail.push({
      label: t(`geo.continents.${current.continent}`),
      view: { level: "continent", continent: current.continent },
    });
  }
  if (current.countryCode) {
    trail.push({
      label: nameOf(current.countryCode),
      view: { level: "country", continent: current.continent, countryCode: current.countryCode },
    });
  }
  if (current.level === "subdivision" && current.subdivision) {
    // Every rung above the one in view, named as a place of the view writes it.
    const named = tagged.find(
      (g) => g.cc === focusCode && depthIn(g.place, current.subdivision) >= 0,
    )?.place;
    const depth = named ? depthIn(named, current.subdivision) : -1;
    for (const step of named?.subdivisions?.slice(0, depth + 1) ?? []) {
      trail.push({
        label: step.name,
        view: {
          level: "subdivision",
          continent: current.continent,
          countryCode: current.countryCode,
          subdivision: step.id,
        },
      });
    }
  }
  if (current.region !== undefined || current.regionId !== undefined) {
    // The region is named as the places write it now: a view kept from another language carries
    // its old name, and its id finds the new one.
    const named = tagged.find((g) => g.cc === focusCode && inRegion(g.place, current))?.place;
    trail.push({
      label: named?.region ?? current.region ?? current.regionId ?? "",
      view: { ...current, level: "region" },
    });
  }

  return (
    <div
      className={[styles.root, className].filter(Boolean).join(" ")}
      style={{ ...foldVars(paper), ...style }}
    >
      <div
        ref={sheet}
        className={`${sheetStyles.sheet} ${styles.sheet}`}
        role="group"
        aria-label={label}
      >
        <MapCanvas
          camera={camera}
          visited={visited}
          focus={focusCode}
          degrees={size.w >= 420 ? (camera.viewBox[2] / size.w) * 9 : undefined}
          borders={focusSubs && focusCode ? { [focusCode]: focusSubs } : undefined}
          areas={washes.length ? washes : undefined}
          onCountry={readOnly ? undefined : onCountry}
        />

        {/* The paper first: the folds and the crumple are in the sheet, the pins
            are laid on top of it. */}
        <Wear level={wear} seed={paper} />
        <CompassRose className={styles.rose} />

        <div className={styles.pins}>
          {laid.map((pin) => {
            const first = pin.places[0];
            const more = pin.places.length - 1;
            // The photo leans by the same angle as the clip holding it, around
            // the same point: the tip. The two make a single object.
            const angle = first.angle ?? pinAngle(first.id);
            // Read-only, a pin is a mark on the paper: its label is read as the map's text.
            const Pin = readOnly ? PIN_MARK : PIN_BUTTON;
            return (
              <Pin
                key={pin.key}
                type={readOnly ? undefined : "button"}
                className={[styles.pin, readOnly && styles.mark, first.ink && INK_CLASS[first.ink]]
                  .filter(Boolean)
                  .join(" ")}
                style={
                  {
                    left: `${pin.x}%`,
                    top: `${pin.y}%`,
                    "--tag-dy": `${Math.abs(pin.dy)}px`,
                  } as CSSProperties
                }
                data-side={pin.side}
                data-photo={pin.photo ? "" : undefined}
                data-dir={pin.dy > 0 ? "up" : pin.dy < 0 ? "down" : undefined}
                data-on={pin.places.some((p) => p.id === selected) || undefined}
                onClick={readOnly ? undefined : () => onPin(pin)}
                // A recipe's pin picks its row: the pick is said, not only drawn.
                aria-pressed={
                  !readOnly && pin.picks ? pin.places.some((p) => p.id === selected) : undefined
                }
                // Begins with the label written on the map, so a reader piloting by voice says
                // what they see; « +5 » is a counter, the name gives the count in words.
                data-a11y-counter={(!readOnly && more > 0) || undefined}
                aria-label={
                  readOnly
                    ? undefined
                    : more > 0
                      ? t("atlasMap.pinRecipes", { label: pin.label, count: pin.places.length })
                      : pin.label === nameOf(first.countryCode)
                        ? pin.label
                        : t("atlasMap.pinInCountry", {
                            label: pin.label,
                            country: nameOf(first.countryCode),
                          })
                }
              >
                {pin.photo && (
                  <span
                    className={styles.photo}
                    style={{ transform: `translateX(-50%) rotate(${angle}deg)` }}
                  >
                    {typeof pin.photo === "string" ? (
                      // The pin is a button named after its recipe: an alt would be read nowhere.
                      <img
                        className={styles.shot}
                        src={pin.photo}
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <span className={styles.shot} />
                    )}
                  </span>
                )}
                <PinMark className={styles.pinMark} clip={Boolean(pin.photo)} angle={angle} />
                {pin.showLabel && (
                  <span className={styles.tag}>
                    {readOnly && more > 0 ? (
                      // Read as the map's text, a mark says its count in words, not « +5 ».
                      <>
                        <span aria-hidden="true">
                          {pin.label}
                          <span className={styles.count}>+{more}</span>
                        </span>
                        <span className={styles.srOnly}>
                          {t("atlasMap.pinRecipes", {
                            label: pin.label,
                            count: pin.places.length,
                          })}
                        </span>
                      </>
                    ) : (
                      <>
                        <span lang={pin.lang}>{pin.label}</span>
                        {more > 0 && <span className={styles.count}>+{more}</span>}
                      </>
                    )}
                    {pin.native && (
                      <span className={styles.tagNative}>
                        <NativeNameText native={pin.native} />
                      </span>
                    )}
                  </span>
                )}
              </Pin>
            );
          })}
        </div>
      </div>

      {(crumbs || children || hidden > 0) && (
        <div className={styles.bar}>
          {crumbs && (
            <nav className={styles.crumbs} aria-label={t("atlasMap.levels")}>
              {trail.map((step, i) =>
                i === trail.length - 1 ? (
                  <span
                    key={`${step.view.level}${step.view.subdivision ?? ""}`}
                    className={styles.here}
                    aria-current="true"
                  >
                    {step.label}
                  </span>
                ) : (
                  <button
                    key={`${step.view.level}${step.view.subdivision ?? ""}`}
                    type="button"
                    className={styles.crumb}
                    onClick={() => go(step.view)}
                  >
                    {step.label}
                  </button>
                ),
              )}
            </nav>
          )}
          {children}
          {hidden > 0 && (
            <span className={styles.rest}>{t("atlasMap.more", { count: hidden })}</span>
          )}
        </div>
      )}
    </div>
  );
}
