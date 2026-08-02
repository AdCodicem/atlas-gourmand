import type { CSSProperties, ReactNode } from "react";
import styles from "./Stamp.module.css";

export type StampShape = "round" | "rect" | "oval" | "hex";
export type StampInk = "red" | "blue" | "green" | "purple";

/**
 * Tampon « visa » — signature visuelle d'Atlas Gourmand.
 * @startingPoint section="Tampons" subtitle="4 formes × 4 encres, effet encre usée" viewport="700x460"
 */
export interface StampProps {
  /** Forme : "round" (défaut, texte circulaire) | "rect" | "oval" | "hex" */
  shape?: StampShape;
  /** Encre : "red" | "blue" | "green" | "purple" */
  ink?: StampInk;
  /** Pays, en capitales sur le tampon (ex: "Việt Nam") */
  country: string;
  /** Région/ville (ex: "Hanoï") */
  region?: string;
  /** Date manuscrite (ex: "12 mars 2026") */
  date?: string;
  /** Texte d'anneau/entête (défaut "Atlas Gourmand") */
  label?: string;
  /** Largeur px (round/hex: 160 ; rect: 210 ; oval: 220) */
  size?: number;
  /** Rotation degrés — utiliser --tilt-1..3 (−3 à 2) */
  tilt?: number;
  /** Encre usée/bavée (défaut true). false = rendu net */
  worn?: boolean;
  /** Animation « coup de tampon » à l'apparition */
  animate?: boolean;
  /** Symbole central (icône Lucide) — round et hex uniquement */
  children?: ReactNode;
  style?: CSSProperties;
}

const INKS: Record<StampInk, string> = {
  red: "var(--visa-red)",
  blue: "var(--visa-blue)",
  green: "var(--visa-green)",
  purple: "var(--visa-purple)",
};
const T: CSSProperties = {
  fontFamily: "var(--font-body)",
  fontWeight: 700,
  textTransform: "uppercase",
};
const HAND: CSSProperties = { fontFamily: "var(--font-hand)", fontWeight: 400 };

export function Stamp({
  shape = "round",
  ink = "red",
  country = "",
  region = "",
  date,
  label = "Atlas Gourmand",
  size,
  tilt = 0,
  worn = true,
  animate = false,
  children,
  style,
}: StampProps) {
  const cls = `${styles.stamp}${worn ? ` ${styles.worn}` : ""}${animate ? ` ${styles.animate}` : ""}`;
  const wrap = (w: number, h: number, svg: ReactNode) => (
    <span
      className={cls}
      style={{
        color: INKS[ink] ?? ink,
        width: w,
        height: h,
        transform: tilt ? `rotate(${tilt}deg)` : undefined,
        ...style,
      }}
    >
      {svg}
      {children && (shape === "round" || shape === "hex") && (
        <span className={styles.center}>{children}</span>
      )}
    </span>
  );
  const cc = "currentColor";
  if (shape === "rect") {
    const w = size || 210,
      h = w * (160 / 260);
    return wrap(
      w,
      h,
      <svg viewBox="0 0 260 160" width={w} height={h}>
        <rect
          x="5"
          y="5"
          width="250"
          height="150"
          rx="7"
          fill="none"
          stroke={cc}
          strokeWidth="3.5"
        />
        <rect
          x="15"
          y="15"
          width="230"
          height="130"
          rx="3"
          fill="none"
          stroke={cc}
          strokeWidth="1.5"
        />
        <text
          x="130"
          y="42"
          textAnchor="middle"
          fill={cc}
          style={{ ...T, fontSize: 11, letterSpacing: 3 }}
        >
          {label}
        </text>
        <text
          x="130"
          y="80"
          textAnchor="middle"
          fill={cc}
          style={{ ...T, fontSize: 24, letterSpacing: 2 }}
        >
          {country}
        </text>
        {region && (
          <text
            x="130"
            y="103"
            textAnchor="middle"
            fill={cc}
            style={{ ...T, fontWeight: 600, fontSize: 13, letterSpacing: 2.5 }}
          >
            {region}
          </text>
        )}
        {date && (
          <text x="130" y="133" textAnchor="middle" fill={cc} style={{ ...HAND, fontSize: 17 }}>
            {date}
          </text>
        )}
      </svg>,
    );
  }
  if (shape === "oval") {
    const w = size || 220,
      h = w * (160 / 260);
    return wrap(
      w,
      h,
      <svg viewBox="0 0 260 160" width={w} height={h}>
        <ellipse cx="130" cy="80" rx="124" ry="74" fill="none" stroke={cc} strokeWidth="3.5" />
        <ellipse cx="130" cy="80" rx="112" ry="62" fill="none" stroke={cc} strokeWidth="1.5" />
        <text
          x="130"
          y="52"
          textAnchor="middle"
          fill={cc}
          style={{ ...T, fontSize: 10.5, letterSpacing: 2.5 }}
        >
          {label}
        </text>
        <text
          x="130"
          y="86"
          textAnchor="middle"
          fill={cc}
          style={{ ...T, fontSize: 21, letterSpacing: 2 }}
        >
          {country}
        </text>
        {region && (
          <text
            x="130"
            y="106"
            textAnchor="middle"
            fill={cc}
            style={{ ...T, fontWeight: 600, fontSize: 12, letterSpacing: 2 }}
          >
            {region}
          </text>
        )}
        {date && (
          <text x="130" y="128" textAnchor="middle" fill={cc} style={{ ...HAND, fontSize: 15 }}>
            {date}
          </text>
        )}
      </svg>,
    );
  }
  if (shape === "hex") {
    const w = size || 160;
    const pts = (r: number) =>
      [0, 60, 120, 180, 240, 300]
        .map((a) => {
          const t = ((a - 90) * Math.PI) / 180;
          return `${(100 + r * Math.cos(t)).toFixed(1)},${(100 + r * Math.sin(t)).toFixed(1)}`;
        })
        .join(" ");
    return wrap(
      w,
      w,
      <svg viewBox="0 0 200 200" width={w} height={w}>
        <polygon points={pts(94)} fill="none" stroke={cc} strokeWidth="3.5" />
        <polygon points={pts(84)} fill="none" stroke={cc} strokeWidth="1.5" />
        <text
          x="100"
          y="60"
          textAnchor="middle"
          fill={cc}
          style={{ ...T, fontSize: 9.5, letterSpacing: 2 }}
        >
          {label}
        </text>
        <text
          x="100"
          y={children ? 92 : 100}
          textAnchor="middle"
          fill={cc}
          style={{ ...T, fontSize: 17, letterSpacing: 1.5 }}
        >
          {country}
        </text>
        {region && (
          <text
            x="100"
            y={children ? 110 : 120}
            textAnchor="middle"
            fill={cc}
            style={{ ...T, fontWeight: 600, fontSize: 11, letterSpacing: 1.5 }}
          >
            {region}
          </text>
        )}
        {date && (
          <text x="100" y="150" textAnchor="middle" fill={cc} style={{ ...HAND, fontSize: 14 }}>
            {date}
          </text>
        )}
      </svg>,
    );
  }
  // round (défaut)
  const w = size || 160;
  return wrap(
    w,
    w,
    <svg viewBox="0 0 200 200" width={w} height={w}>
      <circle cx="100" cy="100" r="92" fill="none" stroke={cc} strokeWidth="3.5" />
      <circle cx="100" cy="100" r="62" fill="none" stroke={cc} strokeWidth="1.5" />
      <path id={`agst-${country}-t`} d="M 26,100 A 74,74 0 0 1 174,100" fill="none" />
      <path id={`agst-${country}-b`} d="M 22,100 A 78,78 0 0 0 178,100" fill="none" />
      <text fill={cc} style={{ ...T, fontSize: 15, letterSpacing: 3 }}>
        <textPath href={`#agst-${country}-t`} startOffset="50%" textAnchor="middle">
          {country}
        </textPath>
      </text>
      <text fill={cc} style={{ ...T, fontWeight: 600, fontSize: 11.5, letterSpacing: 2.5 }}>
        <textPath href={`#agst-${country}-b`} startOffset="50%" textAnchor="middle">
          {region || label}
        </textPath>
      </text>
      <circle cx="30" cy="100" r="3" fill={cc} />
      <circle cx="170" cy="100" r="3" fill={cc} />
      {!children && (
        <text
          x="100"
          y="97"
          textAnchor="middle"
          fill={cc}
          style={{ ...T, fontSize: 10, letterSpacing: 1.5 }}
        >
          {label}
        </text>
      )}
      {date && (
        <text
          x="100"
          y={children ? 128 : 120}
          textAnchor="middle"
          fill={cc}
          style={{ ...HAND, fontSize: 15 }}
        >
          {date}
        </text>
      )}
    </svg>,
  );
}
