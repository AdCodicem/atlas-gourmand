import { useId, type CSSProperties, type ReactNode } from "react";
import styles from "./Photo.module.css";
import {
  ATTACH_AT,
  Attachments,
  attachSpots,
  type Attach,
  type AttachAt,
  type AttachFinish,
  type AttachInk,
} from "./attach";
import { CrumpleFilter, type CrumpleSettings } from "./crumple";
import { hashStr, jitter, seededRandom } from "../../seed";

/** Bord de l'image : coupé net, froissé, ou arraché d'un côté. */
export type PhotoEdge = "cut" | "crumpled" | "torn";
/** Intensité de l'effet de bord. */
export type PhotoEdgeLevel = "light" | "heavy";
/** Le côté arraché d'une page de magazine. */
export type PhotoTornSide = "top" | "right" | "bottom" | "left";
/** Vieillissement « vieille carte postale » — `true` vaut "light". */
export type PhotoPostcard = boolean | "light" | "heavy";
export type PhotoInk = AttachInk;
export type PhotoAttach = Attach;
export type PhotoAttachAt = AttachAt;
export type PhotoAttachFinish = AttachFinish;

/**
 * Image collée dans le carnet, sans le cadre du Polaroid — un tirage, une page
 * de magazine arrachée, une vieille carte postale. Le bord se choisit
 * (`edge` : coupé net, froissé, arraché d'un côté), la carte postale se
 * superpose à n'importe quel bord (`postcard` : virage sépia, marge crème
 * dentelée, bords jaunis, rousseurs, coins usés). Sans `image`, le placeholder
 * rayé « [croquis : …] ». Objet « collé » : il accepte un `tilt` et une ou deux
 * fixations (scotch, agrafe, punaise, trombone), comme le Polaroid. Tout ce qui
 * varie — côté arraché, dents, frange, ondulation, plis, crans, rousseurs —
 * dérive d'une graine tirée du contenu : la même photo s'use toujours pareil.
 * La légende manuscrite s'écrit sur la page, sous l'objet collé.
 * @startingPoint section="Core" subtitle="Tirage, page de magazine arrachée ou vieille carte postale, tenue au trombone" viewport="760x560"
 */
export interface PhotoProps {
  /** URL de la photo ; sinon placeholder rayé « [croquis : …] » */
  image?: string;
  /** Texte alternatif de l'image (défaut : la légende manuscrite si c'est un texte, sinon "") */
  alt?: string;
  /** Légende du placeholder quand pas d'image (défaut = caption) */
  imageNote?: string;
  /**
   * Proportions de l'image, en `aspect-ratio` CSS (ex. "3 / 2", "4 / 5") : la
   * photo est alors recadrée (`object-fit: cover`). Sans ratio, elle garde ses
   * proportions naturelles — et le placeholder prend "3 / 2".
   */
  ratio?: string;
  /** Largeur en px (défaut 300), toujours bornée par la colonne (`max-width: 100%`) */
  width?: number;
  /**
   * Légende manuscrite, écrite au marqueur SUR LA PAGE sous la photo — hors de
   * l'objet collé (minuscules, voix explorateur)
   */
  caption?: ReactNode;
  /** Encre du marqueur : "black" (charbon, défaut) ou l'une des 8 autres encres de tampon */
  ink?: PhotoInk;
  /**
   * Légende IMPRIMÉE de la carte postale (« HÀ NỘI — Le lac Hoàn Kiếm »), en
   * petites capitales dans la marge sous l'image — ignorée sans `postcard`
   */
  postcardCaption?: string;
  /**
   * Bord de l'image : "cut" (coupé net, défaut) | "crumpled" (bords froissés,
   * centre lisible, contour gondolé) | "torn" (un seul côté arraché, frange de
   * papier entre l'encre et la page)
   */
  edge?: PhotoEdge;
  /** Intensité du bord : "light" (défaut) | "heavy" (bande froissée plus large, morsure plus profonde) */
  edgeLevel?: PhotoEdgeLevel;
  /** Côté arraché, pour `edge="torn"` seulement — défaut : tiré de la graine */
  tornSide?: PhotoTornSide;
  /**
   * Vieille carte postale : true/"light" | "heavy" — virage sépia, marge crème
   * aux bords dentelés, jaunissement et rousseurs, coins usés. Combinable avec
   * tout `edge` : arrachée, le côté déchiré remplace la dentelure ; froissée,
   * la bande de plis court sur toute la carte, marge comprise.
   */
  postcard?: PhotoPostcard;
  /**
   * Fixation « posée à la main » : "tape" (scotch) | "staple" (agrafe) | "pin" (punaise)
   * | "paperclip" (trombone, pincé sur le bord : il en dépasse d'un tiers) — aucune par défaut
   */
  attach?: PhotoAttach;
  /**
   * Où la poser : un point unique ("top" | "top-left" | "top-right" | "bottom-left" | "bottom-right"),
   * ou deux fixations avec "corners" (haut gauche + haut droite) | "diagonal" (haut gauche + bas droite) —
   * défaut : "top" pour le scotch et la punaise, "top-left" pour l'agrafe et le trombone. Posée sur
   * l'objet collé, jamais sous la légende manuscrite.
   */
  attachAt?: PhotoAttachAt;
  /** Teinte de la fixation — défaut : ambre jauni (scotch), acier sépia (agrafe), charbon (punaise), acier nu (trombone, qu'une encre gaine de plastique) */
  attachInk?: PhotoInk;
  /** Finition du scotch — "translucent" (défaut) | "kraft". Sans effet sur staple/pin/paperclip. */
  attachFinish?: PhotoAttachFinish;
  /** Angle de la fixation, en degrés — ajouté à l'angle naturel du point d'ancrage (trombone : 0 en haut, 180 en bas), à la place de la petite inclinaison déterministe */
  attachAngle?: number;
  /** Rotation degrés — objet « collé dans le carnet », utiliser --tilt-1..3 (−3 à 2). Aucune par défaut. */
  tilt?: number;
  style?: CSSProperties;
}

const SIDES: readonly PhotoTornSide[] = ["top", "right", "bottom", "left"];

/** Un point d'un bord : position le long du bord (0 → 1, sens horaire), profondeur en px. */
type Pt = readonly [along: number, depth: number];

const pct = (u: number) => `${Math.round(u * 10000) / 100}%`;
const px = (d: number) => `${Math.round(Math.max(0, d) * 10) / 10}px`;

/* Le long du bord la position est en %, la profondeur en px — comme la note
   de StoryCard : les dents s'étirent avec la photo, jamais leur morsure. */
function place(side: PhotoTornSide, [u, d]: Pt): string {
  if (side === "top") return `${pct(u)} ${px(d)}`;
  if (side === "right") return `calc(100% - ${px(d)}) ${pct(u)}`;
  if (side === "bottom") return `${pct(1 - u)} calc(100% - ${px(d)})`;
  return `${px(d)} ${pct(1 - u)}`;
}

/** Contour en `clip-path` : chaque côté donné suit ses points, les autres restent droits. */
function outline(edges: Partial<Record<PhotoTornSide, readonly Pt[]>>): string {
  const pts: string[] = [];
  for (const side of SIDES) {
    const e = edges[side];
    /* Un côté droit ne pose que son angle d'arrivée : le côté suivant repart
       de là, le long du même bord. */
    pts.push(...(e ?? [[1, 0] as const]).map((p) => place(side, p)));
  }
  return `polygon(${pts.join(", ")})`;
}

/** Bruit lisse dans [0, 1] : `k` valeurs tirées, raccordées en cosinus. */
function smoothNoise(rnd: () => number, k: number): (u: number) => number {
  const c = Array.from({ length: k + 1 }, rnd);
  return (u) => {
    const x = Math.min(Math.max(u, 0), 0.99999) * k;
    const i = Math.floor(x);
    const t = (1 - Math.cos((x - i) * Math.PI)) / 2;
    return c[i] * (1 - t) + c[i + 1] * t;
  };
}

/** Morsure d'une page arrachée, en px — `heavy` mord plus profond, frange plus large. */
const TEAR = {
  light: { fibre: 1.6, wander: 4, jag: 0.9, fringe: [0.7, 6] },
  heavy: { fibre: 2.4, wander: 6.5, jag: 1.4, fringe: [1.4, 10.5] },
} as const;

/**
 * Page de magazine arrachée : deux déchirures distinctes sur le même côté.
 * Le papier cède le long d'une ligne fine et fibreuse ; l'encre — l'image —
 * part plus loin, le long d'une ligne à elle. Entre les deux, la frange crème
 * du papier, de largeur irrégulière : la signature d'une page arrachée. Les
 * deux lignes suivent la même dérive lente (une déchirure ne file jamais
 * droit), et l'encre reste toujours en deçà du papier.
 */
function tear(seed: number, level: PhotoEdgeLevel) {
  const rnd = seededRandom(seed);
  const { fibre, wander, jag, fringe } = TEAR[level];
  const drift = smoothNoise(rnd, 5);
  const width = smoothNoise(rnd, 7);
  /* Fond de la déchirure du papier, sous la dérive : les fibres qui en
     dépassent vers l'extérieur ont de quoi s'y dessiner. */
  const base = (u: number) => fibre + drift(u) * wander;

  const paper: Pt[] = [];
  const N = 84;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const d = base(u) + rnd() * jag;
    if (i > 0 && i < N && rnd() < 0.14) {
      /* Une fibre : une pointe très fine qui dépasse la déchirure. */
      const e = 0.0022;
      paper.push([u - e, d], [u, d - 0.6 - rnd() * (fibre - 0.4)], [u + e, d]);
    } else paper.push([u, d]);
  }

  const ink: Pt[] = [];
  const M = 46;
  const [fMin, fMax] = fringe;
  for (let i = 0; i <= M; i++) {
    const u = i / M;
    /* Frange surtout étroite, avec de loin en loin une langue de papier plus large. */
    const f = fMin + (fMax - fMin) * width(u) ** 1.7 + rnd() * 0.7;
    ink.push([u, base(u) + jag + f]);
  }

  const grip = paper.reduce((s, [, d]) => s + d, 0) / paper.length;
  return { paper, ink, grip };
}

/** L'angle par lequel commence chaque côté, rentré de `a` le long du côté et de `b` vers l'intérieur. */
function corner(side: PhotoTornSide, a: number, b: number): string {
  if (side === "top") return `${px(a)} ${px(b)}`;
  if (side === "right") return `calc(100% - ${px(b)}) ${px(a)}`;
  if (side === "bottom") return `calc(100% - ${px(a)}) calc(100% - ${px(b)})`;
  return `${px(b)} calc(100% - ${px(a)})`;
}

/**
 * Contour gondolé d'une photo froissée : une ondulation douce, en px, sur les
 * quatre côtés. Chaque angle est un sommet partagé par ses deux côtés — sans
 * lui, un côté repartirait du bord de la boîte et l'angle dresserait une
 * petite oreille au-dessus de l'ondulation.
 */
function ripple(seed: number, level: PhotoEdgeLevel) {
  const rnd = seededRandom(seed);
  const amp = level === "heavy" ? 3.4 : 1.7;
  const pts: string[] = [];
  let sum = 0;
  let count = 0;
  const N = 28;
  for (const side of SIDES) {
    const wave = smoothNoise(rnd, 6);
    const at = (u: number) => amp * wave(u) + rnd() * 0.3;
    /* L'angle rentre sur ses deux axes : la profondeur de ce côté, et une
       autre, tirée dans la même amplitude, pour le côté qui y arrive. */
    pts.push(corner(side, amp * rnd(), at(0)));
    for (let i = 1; i < N; i++) {
      const d = at(i / N);
      sum += d;
      count++;
      pts.push(place(side, [i / N, d]));
    }
  }
  return { clip: `polygon(${pts.join(", ")})`, grip: sum / count };
}

/**
 * Plis d'une photo froissée, centrés sur le gris (`midtone`) : un tirage
 * cartonné se casse en quelques plis larges qui prennent la lumière d'un côté
 * et l'ombre de l'autre. Trois octaves seulement et un gain sous 1 — plus de
 * facettes fines ou d'arêtes plus dures, et le tirage vire au papier alu. La
 * bande qui les porte s'efface vers le centre (voir le CSS).
 */
const CRUMPLE: Record<PhotoEdgeLevel, CrumpleSettings> = {
  light: { freq: "0.022 0.026", octaves: 3, relief: 5, depth: 0.85, midtone: true },
  heavy: { freq: "0.016 0.02", octaves: 3, relief: 6, depth: 1, midtone: true },
};

/**
 * Rousseurs d'une vieille carte : petites taches brunes, tirées de la graine,
 * surtout près des bords. Seules la taille et la place sortent d'ici — la
 * couleur reste dans le CSS (`--fox-1`, `--fox-2`).
 */
function foxing(seed: number, level: PhotoEdgeLevel): string {
  const rnd = seededRandom(seed ^ 0x5eed);
  const n = level === "heavy" ? 17 : 8;
  const spots: string[] = [];
  for (let i = 0; i < n; i++) {
    let x = rnd() * 100;
    let y = rnd() * 100;
    if (rnd() < 0.6) {
      /* Attirée vers un bord : l'humidité entre par la tranche. */
      const near = rnd() * 13;
      if (rnd() < 0.5) x = rnd() < 0.5 ? near : 100 - near;
      else y = rnd() < 0.5 ? near : 100 - near;
    }
    const big = level === "heavy" && rnd() < 0.3;
    const r = Math.round((big ? 4 + rnd() * 5 : 0.7 + rnd() * 1.9) * 10) / 10;
    const tone = big || rnd() < 0.5 ? "var(--fox-2)" : "var(--fox-1)";
    spots.push(
      `radial-gradient(circle ${r}px at ${Math.round(x * 10) / 10}% ${Math.round(y * 10) / 10}%, ` +
        `${tone}, transparent)`,
    );
  }
  return spots.join(", ");
}

export function Photo({
  image,
  alt,
  imageNote,
  ratio,
  width = 300,
  caption,
  ink = "black",
  postcardCaption,
  edge = "cut",
  edgeLevel = "light",
  tornSide,
  postcard = false,
  attach,
  attachAt,
  attachInk,
  attachFinish = "translucent",
  attachAngle,
  tilt,
  style,
}: PhotoProps) {
  /* useId() ponctue son identifiant : illisible dans un url() CSS, on ne garde
     que l'alphanumérique (voir StoryCard). */
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const text = typeof caption === "string" ? caption : undefined;
  const aged = postcard === true ? "light" : postcard || undefined;
  /* La graine vient du contenu, jamais du rendu ; l'URL de l'image ne sert
     qu'en dernier recours — elle change entre le dev et le build. */
  const key = [postcardCaption, text, imageNote, alt].filter(Boolean).join(" ") || image || "";
  const seed = hashStr(key);

  const side = edge === "torn" ? (tornSide ?? SIDES[seed % 4]) : undefined;
  const torn = side && { side, ...tear(seed, edgeLevel) };
  /* Une carte postale se casse sans gondoler : le carton garde son contour
     (et sa dentelure) même froissé. */
  const rippled = edge === "crumpled" && !aged ? ripple(seed, edgeLevel) : undefined;
  const paperClip = torn ? outline({ [torn.side]: torn.paper }) : rippled?.clip;
  const inkClip = torn && outline({ [torn.side]: torn.ink });
  /* La frange seule : du bord jusqu'à la déchirure de l'encre. */
  const fringeClip =
    torn &&
    `polygon(${[...torn.ink, [1, 0] as const, [0, 0] as const].map((p) => place(torn.side, p)).join(", ")})`;
  const grip = torn?.grip ?? rippled?.grip;

  const crumpleId = `ph${uid}c`;
  const fibreId = `ph${uid}f`;
  const printed = aged && postcardCaption ? postcardCaption : undefined;
  /* Arrachée par le bas, la carte ne perd pas sa légende : elle remonte dans la marge haute. */
  const printedOnTop = side === "bottom";
  /* Une fixation sur le bord bas dépasse sous l'objet : la légende s'écarte. */
  const low =
    !!attach && attachSpots(attachAt ?? ATTACH_AT[attach]).some((s) => s.startsWith("bottom"));

  const printedLine = printed && (
    <span className={`${styles.printed} ${printedOnTop ? styles.printedTop : ""}`}>{printed}</span>
  );

  return (
    <figure
      className={`${styles.photo} ${styles[ink]}`}
      data-edge={edge}
      data-edge-level={edge === "cut" ? undefined : edgeLevel}
      data-torn-side={side}
      data-postcard={aged}
      data-attach-low={low || undefined}
      style={{ width, ...style }}
    >
      <div
        className={styles.object}
        style={
          {
            ...(tilt ? { transform: `rotate(${tilt}deg)` } : null),
            ...(grip !== undefined ? { "--ph-grip": `${Math.round(grip * 10) / 10}px` } : null),
          } as CSSProperties
        }
      >
        <div className={styles.sheet}>
          <div
            className={styles.paper}
            style={
              {
                clipPath: paperClip,
                ...(aged
                  ? { "--dk-k": 0.9 + (seed % 21) / 100, "--foxing": foxing(seed, aged) }
                  : null),
              } as CSSProperties
            }
          >
            {torn && (
              <div
                className={styles.fibres}
                style={{ filter: `url(#${fibreId})`, clipPath: fringeClip }}
                aria-hidden="true"
              />
            )}
            <div className={styles.plate} style={{ clipPath: inkClip }}>
              {printedOnTop && printedLine}
              <div
                className={`${styles.print} ${ratio ? styles.fill : ""}`}
                style={{ aspectRatio: ratio ?? (image ? undefined : "3 / 2") }}
              >
                {image ? (
                  <img className={styles.img} src={image} alt={alt ?? text ?? ""} />
                ) : (
                  <span className={styles.ph}>[croquis : {imageNote || text || "photo"}]</span>
                )}
              </div>
              {!printedOnTop && printedLine}
            </div>
            {aged && <div className={styles.age} aria-hidden="true" />}
            {edge === "crumpled" && (
              <div
                className={styles.crumple}
                style={{ filter: `url(#${crumpleId})` }}
                aria-hidden="true"
              />
            )}
          </div>
        </div>
        {(edge === "crumpled" || torn) && (
          <svg className={styles.defs} aria-hidden="true" focusable="false">
            {edge === "crumpled" && (
              <CrumpleFilter id={crumpleId} seed={seed} {...CRUMPLE[edgeLevel]} />
            )}
            {torn && (
              /* Fibres de la frange : un bruit étiré en travers de la
                 déchirure, brun pâle, sur la couche découpée à la frange. */
              <filter id={fibreId} x="0" y="0" width="100%" height="100%">
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency={side === "top" || side === "bottom" ? "0.9 0.05" : "0.05 0.9"}
                  numOctaves={2}
                  seed={seed % 9973}
                />
                <feColorMatrix
                  type="matrix"
                  values="0 0 0 0 0.55  0 0 0 0 0.47  0 0 0 0 0.34  1.1 0 0 0 -0.52"
                />
                <feComposite in2="SourceGraphic" operator="in" />
              </filter>
            )}
          </svg>
        )}
        {attach && (
          <Attachments
            kind={attach}
            at={attachAt}
            ink={attachInk}
            finish={attachFinish}
            angle={attachAngle}
            seed={key}
          />
        )}
      </div>
      {caption && (
        <figcaption className={styles.caption}>
          <span style={{ transform: `rotate(${text ? jitter(text, 1.2) : -0.8}deg)` }}>
            {caption}
          </span>
        </figcaption>
      )}
    </figure>
  );
}
