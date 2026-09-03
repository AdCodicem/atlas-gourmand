import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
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
  type MapInk,
  type MapWear,
} from "./sheet";
import {
  CONTINENT_LABELS,
  continentView,
  countryLabel,
  lookupCountry,
  lookupCountryCode,
  worldMap,
  type ContinentId,
  type WorldCountry,
} from "./geo";
import { boxOfPoints, padBox, project, WORLD_VIEW, type Box } from "./projection";

export type MapLevel = "world" | "continent" | "country" | "region";
export type { MapInk, MapWear };

/** Une recette posée sur la carte. */
export interface MapPlace {
  /** Identifiant stable — celui de la recette */
  id: string;
  /** Ce que porte l'étiquette : le nom du plat, ou celui du lieu */
  label: string;
  /** Latitude en degrés décimaux (nord positif) */
  lat: number;
  /** Longitude en degrés décimaux (est positif) */
  lon: number;
  /** Pays, écrit comme dans le carnet — « Việt Nam », « Grèce », ou le code ISO2 */
  country: string;
  /** Région ou ville — c'est le dernier niveau de la carte */
  region?: string;
  /** Encre de l'épingle — défaut : l'accent de la marque */
  ink?: MapInk;
  /**
   * Met la recette en avant : une pince tient sa photo au-dessus de l'épingle.
   * L'URL de l'image, ou `true` pour le placeholder rayé en attendant. La
   * vignette n'apparaît qu'aux niveaux où l'épingle ne vaut que cette
   * recette-là — au monde entier, une épingle vaut tout un pays.
   */
  photo?: string | boolean;
  /** Angle d'accroche imposé, en degrés — sinon la graine décide (±8°) */
  angle?: number;
}

/** Où se trouve la carte dans la hiérarchie Monde › Continent › Pays › Région. */
export interface AtlasView {
  level: MapLevel;
  continent?: ContinentId;
  /** Pays, dans la graphie utilisée par les `places` */
  country?: string;
  region?: string;
}

/**
 * Mappemonde du carnet — la carte routière qu'on déplie sur la table pour
 * retrouver d'où viennent les recettes. On y descend d'un cran à chaque clic :
 * le monde entier, un continent, un pays, une région. Les recettes sont
 * plantées à leurs coordonnées réelles ; celles qui se recouvrent à l'échelle
 * courante ne font qu'une épingle, qu'un clic déplie au niveau suivant.
 *
 * La géographie (229 pays, frontières Natural Earth) n'est chargée que si
 * l'application importe `@atlas-gourmand/ui/world-map` — sans elle la carte se
 * réduit à son quadrillage, les épingles restent justes.
 *
 * Le composant se pilote des deux façons : laissé à lui-même il navigue seul
 * (`defaultView`), ou l'écran tient la barre (`view` + `onViewChange`).
 * @startingPoint section="Carte" subtitle="Mappemonde pliée, quatre niveaux de zoom, recettes épinglées" viewport="1000x680"
 */
export interface AtlasMapProps {
  /** Les recettes à épingler */
  places?: MapPlace[];
  /** Vue courante — passe le composant en mode contrôlé */
  view?: AtlasView;
  /** Vue initiale en mode non contrôlé — défaut : le monde entier */
  defaultView?: AtlasView;
  /** Appelé à chaque changement de niveau, dans les deux modes */
  onViewChange?: (view: AtlasView) => void;
  /** Appelé quand une épingle est choisie au dernier niveau de la hiérarchie */
  onSelectPlace?: (place: MapPlace) => void;
  /** Id de la recette mise en avant */
  selected?: string;
  /**
   * Nombre maximal d'épingles affichées — les premières de la liste priment.
   * Défaut 16 : au niveau du monde une épingle vaut un pays, et un pays sans
   * épingle ne se rejoint plus qu'en cliquant sa silhouette.
   */
  maxPins?: number;
  /** Étiquettes au bout des épingles (défaut true — effacées d'office sur carte étroite) */
  labels?: boolean;
  /** Fil d'Ariane intégré (défaut true) */
  crumbs?: boolean;
  /**
   * Usure du papier : true/"light" (défaut), "heavy" (carte de terrain),
   * false (neuve). En usure légère, une feuille étroite garde le grain, le
   * froissage et le jaunissement, mais laisse tomber les plis.
   */
  wear?: MapWear;
  /** Format de départ de la feuille — ajusté ensuite à sa taille réelle. Défaut 1.7 */
  ratio?: number;
  /** Texte de graine : les plis tombent toujours au même endroit */
  seed?: string;
  /** Libellé accessible de la carte */
  label?: string;
  /** Contenu libre posé dans le bandeau, à côté du fil d'Ariane */
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/** Une épingle : le cran de hiérarchie qu'elle ouvre, et ce qu'il contient. */
interface Cluster {
  key: string;
  /** Les recettes du groupe, la plus centrale en tête */
  places: MapPlace[];
  /** Position dans le repère monde */
  at: [number, number];
  /** Ce que l'étiquette annonce : le pays, la région, ou le plat */
  label: string;
  /** Vignette tenue par la pince, si l'épingle ne vaut qu'une recette marquée */
  photo?: string | boolean;
}

/** Cotes de la vignette photo, en pixels — la pince en tient une petite. */
const PHOTO_W = 54;
const PHOTO_H = 42;

export function AtlasMap({
  places = [],
  view,
  defaultView,
  onViewChange,
  onSelectPlace,
  selected,
  maxPins = 16,
  labels = true,
  crumbs = true,
  wear = true,
  ratio: ratioProp = 1.7,
  seed,
  label = "Carte des recettes",
  children,
  className,
  style,
}: AtlasMapProps) {
  const [inner, setInner] = useState<AtlasView>(defaultView ?? { level: "world" });
  const current = view ?? inner;

  const go = useCallback(
    (next: AtlasView) => {
      if (view === undefined) setInner(next);
      onViewChange?.(next);
    },
    [view, onViewChange],
  );

  /* La feuille mesure elle-même son format : c'est la CSS qui décide de sa
     forme, et elle en change avec la largeur du conteneur. Le cadrage suit. */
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

  /* Chaque recette est rattachée une fois pour toutes à son pays du jeu de
     données : c'est cette clé qui sert ensuite partout — teinte du pays,
     filtrage par continent, cadrage. */
  const tagged = useMemo(
    () =>
      places.map((place) => {
        const cc = lookupCountryCode(place.country);
        return { place, cc, continent: cc ? worldMap()[cc]?.c : undefined };
      }),
    [places],
  );

  const visited = useMemo(() => {
    const set = new Set<string>();
    for (const t of tagged) if (t.cc) set.add(t.cc);
    return set;
  }, [tagged]);

  const focusCountry: WorldCountry | undefined = useMemo(
    () => (current.country ? lookupCountry(current.country) : undefined),
    [current.country],
  );
  const focusCode = useMemo(
    () => (current.country ? lookupCountryCode(current.country) : undefined),
    [current.country],
  );

  /* Les recettes que le niveau courant laisse voir. */
  const inView = useMemo(
    () =>
      tagged
        .filter(({ place, cc, continent }) => {
          if (current.level === "world") return true;
          if (current.level === "continent") return continent === current.continent;
          if (!focusCode || cc !== focusCode) return false;
          return current.level === "country" || place.region === current.region;
        })
        .map((t) => t.place),
    [tagged, current, focusCode],
  );

  /* Cadrage : le cadre brut du niveau, élargi au format de la feuille. */
  const camera = useMemo(() => {
    let frame: Box = WORLD_VIEW;
    if (current.level === "continent" && current.continent) {
      frame = continentView(current.continent);
    } else if (current.level === "country" && focusCountry) {
      frame = padBox(focusCountry.b, 0.16);
    } else if (current.level === "region") {
      // Une région n'a pas de frontière ici : son cadre, ce sont ses recettes.
      // La fenêtre minimale vaut près de la moitié du pays, et pas seulement de
      // quoi tenir les épingles : deux adresses de la même ville tiendraient
      // dans un mouchoir, et la carte n'y montrerait plus qu'un aplat — à cette
      // échelle le trait de côte a épuisé le détail qu'on a gardé de lui.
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
  }, [current, focusCountry, inView, ratio]);

  /* Une épingle par cran de la hiérarchie, pas par recette : le monde et les
     continents épinglent des pays, un pays épingle ses régions, une région
     épingle enfin ses recettes. L'étiquette nomme donc toujours ce qu'un clic
     va ouvrir, et deux recettes de Hanoï ne plantent pas deux punaises l'une
     sur l'autre. */
  const pins = useMemo(() => {
    const groups = new Map<string, MapPlace[]>();
    for (const p of inView) {
      const key =
        current.level === "region"
          ? p.id
          : current.level === "country"
            ? (p.region ?? p.id)
            : (lookupCountryCode(p.country) ?? p.country);
      const g = groups.get(key);
      if (g) g.push(p);
      else groups.set(key, [p]);
    }

    const out: Cluster[] = [];
    for (const [key, group] of groups) {
      const pts = group.map((p) => project(p.lon, p.lat));
      // Le groupe se pose sur celle de ses recettes qui est la plus centrale —
      // un lieu réel, jamais une moyenne qui tomberait en pleine mer.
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
      // Hors feuille : le cadrage a bougé sous l'épingle. Inutile de la coller
      // au bord — le compte du bandeau en rend raison.
      if (x < -2 || x > 102 || y < -2 || y > 102) continue;
      const first = group[best];
      out.push({
        key,
        places: [first, ...group.filter((p) => p !== first)],
        at,
        label:
          current.level === "region"
            ? first.label
            : current.level === "country"
              ? (first.region ?? first.label)
              : countryLabel(first.country),
        // Une photo ne se montre que si l'épingle désigne cette recette-là :
        // au monde et au continent une épingle vaut un pays entier, elle
        // mentirait sur ce qu'un clic va ouvrir.
        photo:
          group.length === 1 && (current.level === "country" || current.level === "region")
            ? first.photo
            : undefined,
      });
    }
    return out.slice(0, Math.max(0, maxPins));
  }, [inView, camera, current.level, maxPins]);

  /* Placement des étiquettes : elles se posent à côté de l'épingle, et se
     décalent verticalement tant qu'elles en recouvrent une autre. Celles qui
     ne trouvent pas de place s'effacent — l'épingle, elle, reste. */
  const laid = useMemo(() => {
    const taken: Array<[number, number, number, number]> = [];
    const marks: Array<[number, number]> = [];
    const hPct = (24 / size.h) * 100;
    const step = (24 / size.h) * 100;

    // D'abord les positions, ensuite seulement les étiquettes : une vignette
    // photo occupe le papier au-dessus de son épingle, et les étiquettes des
    // autres doivent pouvoir l'éviter — même celles qui viennent avant.
    const placed = pins.map((pin) => {
      const [x0, y] = camera.toSheet(pin.at);
      let x = x0;
      // Deux adresses d'une même rue tombent sur le même pixel : la seconde
      // s'écarte d'un cheveu pour rester saisissable. À cette échelle l'écart
      // vaut quelques centaines de mètres — moins que la longueur du trottoir.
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
      const text = pin.label.length + (pin.places.length > 1 ? 3 : 0);
      // Largeur estimée : la mesurer coûterait un aller-retour de layout par
      // épingle, pour un placement qui n'a besoin que d'un ordre de grandeur.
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
          dy = -d * 24; // positif = l'étiquette est remontée
          free = true;
          taken.push([left, top, wPct, hPct]);
          break;
        }
      }
      return { ...pin, x, y, side, dy, showLabel: labels && free };
    });
  }, [pins, camera, size, labels]);

  const hidden = inView.length - laid.reduce((n, p) => n + p.places.length, 0);

  /** Le cran suivant pour une recette donnée, ou rien si on est au bout. */
  const deeper = useCallback(
    (place: MapPlace): AtlasView | undefined => {
      if (current.level === "world") {
        const continent = tagged.find((t) => t.place.id === place.id)?.continent;
        return continent ? { level: "continent", continent } : undefined;
      }
      if (current.level === "continent") {
        return { level: "country", continent: current.continent, country: place.country };
      }
      if (current.level === "country" && place.region) {
        return {
          level: "region",
          continent: current.continent,
          country: place.country,
          region: place.region,
        };
      }
      return undefined;
    },
    [tagged, current],
  );

  const onPin = (cluster: Cluster) => {
    // Un clic descend d'un cran tant qu'il en reste un ; arrivé au bout de la
    // hiérarchie, il choisit la recette.
    const next = deeper(cluster.places[0]);
    if (next) go(next);
    else onSelectPlace?.(cluster.places[0]);
  };

  const onCountry = (cc: string) => {
    const c = worldMap()[cc];
    if (!c) return;
    if (current.level === "world") return go({ level: "continent", continent: c.c });
    // La graphie du carnet l'emporte : si une recette nomme ce pays, c'est son
    // écriture qui voyage dans la vue, pas celle du jeu de données.
    const written = tagged.find((t) => t.cc === cc)?.place.country ?? c.n;
    go({ level: "country", continent: c.c, country: written });
  };

  /* Fil d'Ariane — chaque cran franchi reste cliquable pour revenir. */
  const trail: Array<{ label: string; view: AtlasView }> = [
    { label: "Monde", view: { level: "world" } },
  ];
  if (current.continent) {
    trail.push({
      label: CONTINENT_LABELS[current.continent],
      view: { level: "continent", continent: current.continent },
    });
  }
  if (current.country) {
    trail.push({
      label: countryLabel(current.country),
      view: { level: "country", continent: current.continent, country: current.country },
    });
  }
  if (current.region) {
    trail.push({ label: current.region, view: { ...current, level: "region" } });
  }

  return (
    <div
      className={[styles.root, className].filter(Boolean).join(" ")}
      style={{ ...foldVars(seed ?? label), ...style }}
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
          onCountry={onCountry}
        />

        {/* Le papier d'abord : les plis et le froissage sont dans la feuille,
            les épingles sont posées dessus. */}
        <Wear level={wear} seed={seed ?? label} />
        <CompassRose className={styles.rose} />

        <div className={styles.pins}>
          {laid.map((pin) => {
            const first = pin.places[0];
            const more = pin.places.length - 1;
            // La photo penche du même angle que la pince qui la tient, autour du
            // même point : la pointe. Les deux ne font qu'un objet.
            const angle = first.angle ?? pinAngle(first.id);
            return (
              <button
                key={pin.key}
                type="button"
                className={[styles.pin, first.ink && INK_CLASS[first.ink]]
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
                onClick={() => onPin(pin)}
                aria-label={
                  more > 0
                    ? `${pin.label}, ${pin.places.length} recettes`
                    : `${pin.label}, ${first.country}`
                }
              >
                {pin.photo && (
                  <span
                    className={styles.photo}
                    style={{ transform: `translateX(-50%) rotate(${angle}deg)` }}
                  >
                    {typeof pin.photo === "string" ? (
                      <img className={styles.shot} src={pin.photo} alt="" />
                    ) : (
                      <span className={styles.shot} />
                    )}
                  </span>
                )}
                <PinMark className={styles.pinMark} clip={Boolean(pin.photo)} angle={angle} />
                {pin.showLabel && (
                  <span className={styles.tag}>
                    {pin.label}
                    {more > 0 && <span className={styles.count}>+{more}</span>}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {(crumbs || children || hidden > 0) && (
        <div className={styles.bar}>
          {crumbs && (
            <nav className={styles.crumbs} aria-label="Niveau de la carte">
              {trail.map((step, i) =>
                i === trail.length - 1 ? (
                  <span key={step.label} className={styles.here} aria-current="true">
                    {step.label}
                  </span>
                ) : (
                  <button
                    key={step.label}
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
            <span className={styles.rest}>
              + {hidden} autre{hidden > 1 ? "s" : ""} recette{hidden > 1 ? "s" : ""}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
