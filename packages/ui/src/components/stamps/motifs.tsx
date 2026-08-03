import type { ReactNode } from "react";

/**
 * Bibliothèque de motifs illustrés des tampons — gravures au trait fin,
 * dessinées dans un repère 100×100, encre héritée via `currentColor`.
 * Quatre familles : culinaire, monument, carte, nature (faune/flore).
 * `boussole` est le motif de repli quand un pays n'a pas encore le sien.
 */
export type StampMotifId =
  | "pho"
  | "piment"
  | "tajine"
  | "jebena"
  | "temple"
  | "torii"
  | "pyramide"
  | "halong"
  | "carte-vietnam"
  | "carte-italie"
  | "lama"
  | "elephant"
  | "cedre"
  | "boussole";

export type StampMotifCategory = "culinaire" | "monument" | "carte" | "nature";

export interface StampMotifDef {
  /** Légende française (docs, galeries) */
  label: string;
  category: StampMotifCategory;
  /** Tracés SVG (repère 100×100, trait `currentColor` hérité du groupe) */
  art: ReactNode;
}

export const STAMP_MOTIFS: Record<StampMotifId, StampMotifDef> = {
  pho: {
    label: "Bol de phở fumant",
    category: "culinaire",
    art: (
      <>
        <ellipse cx="50" cy="57" rx="30" ry="7" />
        <path d="M20 57 C21 74 33 84 50 84 C67 84 79 74 80 57" />
        <path d="M41 84 L43 90 L57 90 L59 84" />
        <path d="M31 60 C40 65 60 65 69 60" strokeWidth={2.2} />
        <path d="M56 55 L79 20" strokeWidth={2.6} />
        <path d="M63 57 L88 28" strokeWidth={2.6} />
        <path d="M36 44 C32 38 40 33 36 26" strokeWidth={2.4} />
        <path d="M48 46 C44 40 52 35 48 28" strokeWidth={2.4} />
      </>
    ),
  },
  piment: {
    label: "Piments séchés",
    category: "culinaire",
    art: (
      <>
        <path d="M32 38 C24 56 35 76 57 84 C69 88 78 81 79 73" />
        <path d="M79 73 C67 78 53 72 45 61 C37 51 34 44 37 37" />
        <path d="M34 37 C31 29 35 23 43 22" />
        <path d="M37 34 L30 28" strokeWidth={2.4} />
        <path d="M60 30 C71 35 76 46 74 57" strokeWidth={2.6} />
        <path d="M60 30 C56 25 58 20 63 18" strokeWidth={2.6} />
      </>
    ),
  },
  tajine: {
    label: "Tajine en terre cuite",
    category: "culinaire",
    art: (
      <>
        <circle cx="50" cy="16" r="4.5" />
        <path d="M46 21 C34 27 25 44 22 64" />
        <path d="M54 21 C66 27 75 44 78 64" />
        <path d="M36 50 L41 44 L46 50 L51 44 L56 50 L61 44 L66 50" strokeWidth={2.2} />
        <path d="M13 64 L87 64" />
        <path d="M16 64 C17 74 24 80 33 81 L67 81 C76 80 83 74 84 64" />
      </>
    ),
  },
  jebena: {
    label: "Jebena du café",
    category: "culinaire",
    art: (
      <>
        <ellipse cx="45" cy="60" rx="19" ry="17" />
        <path d="M40 44 C42 36 42 29 38 22" />
        <path d="M50 44 C48 36 48 29 52 22" />
        <path d="M35 20 L55 20" />
        <circle cx="45" cy="14" r="3" />
        <path d="M62 52 C70 47 74 41 76 34" />
        <path d="M64 60 C73 55 78 48 81 40" />
        <path d="M76 34 L81 40" />
        <path d="M27 46 C15 48 14 63 26 68" />
        <path d="M38 77 L36 86 L54 86 L52 77" />
      </>
    ),
  },
  temple: {
    label: "Temple aux colonnes",
    category: "monument",
    art: (
      <>
        <path d="M17 39 L50 15 L83 39 Z" />
        <path d="M20 39 L80 39 M23 45 L77 45" strokeWidth={2.6} />
        <path
          d="M28 50 L28 74 M42.7 50 L42.7 74 M57.3 50 L57.3 74 M72 50 L72 74"
          strokeWidth={2.8}
        />
        <path
          d="M24 50 L32 50 M38.7 50 L46.7 50 M53.3 50 L61.3 50 M68 50 L76 50"
          strokeWidth={2.4}
        />
        <path
          d="M24 74 L32 74 M38.7 74 L46.7 74 M53.3 74 L61.3 74 M68 74 L76 74"
          strokeWidth={2.4}
        />
        <path d="M16 80 L84 80 M12 86 L88 86" />
      </>
    ),
  },
  torii: {
    label: "Torii",
    category: "monument",
    art: (
      <>
        <path d="M10 26 C30 20 70 20 90 26" />
        <path d="M16 33 L84 33" />
        <path d="M27 30 L31 86" />
        <path d="M73 30 L69 86" />
        <path d="M21 50 L79 50" />
        <path d="M50 33 L50 50" />
        <path d="M22 86 L40 86 M60 86 L78 86" strokeWidth={2.6} />
      </>
    ),
  },
  pyramide: {
    label: "Pyramide à degrés",
    category: "monument",
    art: (
      <>
        <path d="M8 87 L92 87" />
        <path d="M13 87 L20 70 L80 70 L87 87" />
        <path d="M27 70 L33 55 L67 55 L73 70" />
        <path d="M39 55 L44 42 L56 42 L61 55" />
        <path d="M45 42 L45 34 L55 34 L55 42" />
        <path d="M44 87 L48 42 M56 87 L52 42" strokeWidth={2.4} />
        <path d="M45.5 76 L54.5 76 M46.5 65 L53.5 65 M47.5 54 L52.5 54" strokeWidth={1.8} />
      </>
    ),
  },
  halong: {
    label: "Baie et jonque",
    category: "monument",
    art: (
      <>
        <path d="M14 78 C9 64 13 47 22 38 C28 32 35 38 35 48 C35 60 32 70 28 78" />
        <path d="M69 78 C66 68 67 55 73 47 C78 41 84 48 83 58 C82 68 79 74 77 78" />
        <path d="M38 72 C43 78 59 78 64 72" />
        <path d="M40 67 L62 67" strokeWidth={2.4} />
        <path d="M49 67 L49 34" strokeWidth={2.4} />
        <path d="M49 34 C59 38 63 46 63 58 L49 62" strokeWidth={2.4} />
        <path d="M49 43 L59 46 M49 52 L61 54" strokeWidth={1.8} />
        <path d="M8 85 C14 81 20 89 26 85 C32 81 38 89 44 85" strokeWidth={2.2} />
        <path d="M56 88 C62 84 68 92 74 88 C80 84 86 92 92 88" strokeWidth={2.2} />
      </>
    ),
  },
  "carte-vietnam": {
    label: "Silhouette du Việt Nam",
    category: "carte",
    art: (
      <>
        <path d="M38 8 C46 5 55 7 60 12 C62 15 60 19 55 21 C48 24 44 28 45 34 C46 41 52 46 58 52 C66 60 71 68 72 77 C73 87 67 94 58 93 C51 92 48 87 51 81 C54 76 58 72 58 65 C58 57 51 52 45 45 C38 37 33 27 34 17 C34.5 12 35.5 9 38 8 Z" />
        <circle cx="45" cy="15" r="2.2" fill="currentColor" stroke="none" />
      </>
    ),
  },
  "carte-italie": {
    label: "Silhouette de l'Italie",
    category: "carte",
    art: (
      <>
        <path d="M33 11 C41 5 52 7 56 13 C58 17 55 20 54 25 C53 31 56 36 61 42 C67 49 74 55 79 59 C84 63 84 69 79 69 C73 69 69 65 64 63 C59 61 55 62 55 66 C55 70 58 73 59 77 C60 81 56 84 52 82 C47 80 46 75 47 71 C48 67 47 62 44 56 C40 48 33 39 30 29 C28 21 29 15 33 11 Z" />
        <path d="M38 86 L50 83 L45 93 Z" />
        <path d="M20 57 C18 51 21 45 25 47 C29 49 28 57 25 61 C22 64 21 61 20 57 Z" />
      </>
    ),
  },
  lama: {
    label: "Lama des Andes",
    category: "nature",
    art: (
      <>
        <path d="M28 17 C26 11 30 9 32 14" />
        <path d="M37 15 C37 9 41 9 40 15" />
        <path d="M27 17 C24 20 24 25 28 27 L35 28 C39 28 40 23 39 16" />
        <path d="M28 27 C27 37 27 46 27 53" />
        <path d="M39 26 C39 35 39 43 41 49" />
        <path d="M41 49 C50 44 63 44 71 50 C78 55 80 62 78 68" />
        <path d="M27 53 C27 60 30 64 35 66" />
        <path d="M37 67 C48 70 62 70 72 67" strokeWidth={2.6} />
        <path d="M34 66 L34 88 M43 68 L43 88 M64 68 L64 88 M73 66 L73 88" strokeWidth={2.8} />
        <path d="M78 55 C83 54 84 58 81 61" strokeWidth={2.4} />
        <circle cx="31" cy="21" r="1.8" fill="currentColor" stroke="none" />
      </>
    ),
  },
  elephant: {
    label: "Éléphant",
    category: "nature",
    art: (
      <>
        <path d="M22 45 C23 31 35 23 49 23 C64 23 76 31 78 45 C79 53 78 61 76 69" />
        <path d="M22 45 C17 51 14 59 15 66 C16 72 21 73 23 68 C25 63 24 57 26 51" />
        <path d="M42 33 C35 36 33 46 37 54 C41 61 49 61 51 54 C53 46 49 36 44 33 Z" />
        <path d="M30 66 L30 87 M40 69 L40 87 M61 69 L61 87 M71 66 L71 87" strokeWidth={2.8} />
        <path d="M40 69 C47 73 54 73 61 69" strokeWidth={2.4} />
        <path d="M77 58 C82 62 82 68 79 72" strokeWidth={2.4} />
        <circle cx="30" cy="39" r="1.8" fill="currentColor" stroke="none" />
      </>
    ),
  },
  cedre: {
    label: "Cèdre",
    category: "nature",
    art: (
      <>
        <path d="M50 88 L50 62" />
        <path d="M41 88 L59 88" strokeWidth={2.6} />
        <path d="M17 62 C31 56 69 56 83 62" />
        <path d="M24 50 C36 45 64 45 76 50" />
        <path d="M31 38 C41 34 59 34 69 38" />
        <path d="M39 27 C46 24 54 24 61 27" />
        <path d="M46 18 C48 14 52 14 54 18" />
      </>
    ),
  },
  boussole: {
    label: "Rose des vents",
    category: "nature",
    art: (
      <>
        <circle cx="50" cy="50" r="36" />
        <circle cx="50" cy="50" r="29" strokeWidth={1.8} />
        <path d="M50 20 L56 44 L80 50 L56 56 L50 80 L44 56 L20 50 L44 44 Z" strokeWidth={2.6} />
        <path d="M67 33 L71 29 M67 67 L71 71 M33 67 L29 71 M33 33 L29 29" strokeWidth={2.4} />
        <circle cx="50" cy="50" r="2.5" fill="currentColor" stroke="none" />
        <path d="M50 6 L53 12 L47 12 Z" fill="currentColor" stroke="none" />
      </>
    ),
  },
};

export const STAMP_MOTIF_IDS = Object.keys(STAMP_MOTIFS) as StampMotifId[];

/** Minuscules sans diacritiques — clé de correspondance pays → motif. */
export function normalizeName(s: string): string {
  return s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

const COUNTRY_MOTIFS: Record<string, StampMotifId> = {
  "viet nam": "pho",
  vietnam: "pho",
  mexique: "pyramide",
  maroc: "tajine",
  grece: "temple",
  perou: "lama",
  japon: "torii",
  thailande: "elephant",
  liban: "cedre",
  ethiopie: "jebena",
  italie: "carte-italie",
};

/** Motif dessiné main d'un pays, s'il existe. */
export function resolveCuratedMotifId(country: string): StampMotifId | undefined {
  return COUNTRY_MOTIFS[normalizeName(country)];
}

/** Motif par défaut d'un pays ; `boussole` si le pays n'a pas encore le sien. */
export function resolveMotifId(country: string): StampMotifId {
  return resolveCuratedMotifId(country) ?? "boussole";
}

/**
 * Registre des silhouettes de pays (tracés 100×100, clé ISO 3166-1 alpha-2).
 * Rempli par l'import de `@atlas-gourmand/ui/country-maps` — opt-in pour ne pas
 * alourdir le bundle principal. Sans lui, les pays sans motif dessiné retombent
 * sur la rose des vents.
 */
let countryMaps: Record<string, string> = {};
let nameIndex: Map<string, string> | null = null;

const mapKey = (s: string) => normalizeName(s).replace(/[\s'’.-]/g, "");

export function registerCountryMaps(maps: Record<string, string>): void {
  countryMaps = { ...countryMaps, ...maps };
  nameIndex = null;
}

/** Silhouette d'un pays enregistré — nom français/anglais ou code ISO2. */
export function lookupCountryMap(country: string): string | undefined {
  const codes = Object.keys(countryMaps);
  if (!codes.length) return undefined;
  if (!nameIndex) {
    nameIndex = new Map();
    for (const cc of codes) nameIndex.set(cc, cc);
    for (const locale of ["fr", "en"]) {
      let dn: Intl.DisplayNames | undefined;
      try {
        dn = new Intl.DisplayNames([locale], { type: "region" });
      } catch {
        continue; // Intl indisponible : les codes ISO2 restent utilisables
      }
      for (const cc of codes) {
        try {
          const name = dn.of(cc.toUpperCase());
          if (name && name !== cc.toUpperCase()) nameIndex.set(mapKey(name), cc);
        } catch {
          // code non reconnu par CLDR — accessible via son code brut
        }
      }
    }
  }
  const cc = nameIndex.get(mapKey(country));
  return cc ? countryMaps[cc] : undefined;
}
