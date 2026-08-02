import React from "react";
const CSS = `
.ag-stamp{display:inline-block;position:relative;user-select:none}
.ag-stamp--worn{opacity:.86;-webkit-mask-image:repeating-radial-gradient(circle at 37% 43%,#000 0 1.6px,rgba(0,0,0,.5) 1.6px 2.2px,#000 2.2px 4.9px);mask-image:repeating-radial-gradient(circle at 37% 43%,#000 0 1.6px,rgba(0,0,0,.5) 1.6px 2.2px,#000 2.2px 4.9px)}
.ag-stamp--animate{animation:ag-stamp-in .35s var(--ease-out) both}
@keyframes ag-stamp-in{0%{transform:scale(1.3);opacity:0}60%{transform:scale(.97);opacity:1}100%{transform:scale(1)}}
.ag-stamp__center{position:absolute;left:50%;top:50%;transform:translate(-50%,-58%);display:flex;align-items:center;justify-content:center}
.ag-stamp__center svg{width:26px;height:26px}
`;
function inject() {
  if (typeof document !== "undefined" && !document.getElementById("ag-css-stamp")) {
    const s = document.createElement("style"); s.id = "ag-css-stamp"; s.textContent = CSS;
    document.head.appendChild(s);
  }
}
const INKS = { red: "var(--visa-red)", blue: "var(--visa-blue)", green: "var(--visa-green)", purple: "var(--visa-purple)" };
const T = { fontFamily: "var(--font-body)", fontWeight: 700, textTransform: "uppercase" };
const HAND = { fontFamily: "var(--font-hand)", fontWeight: 400 };

export function Stamp({ shape = "round", ink = "red", country = "", region = "", date, label = "Atlas Gourmand", size, tilt = 0, worn = true, animate = false, children, style }) {
  inject();
  const cls = `ag-stamp${worn ? " ag-stamp--worn" : ""}${animate ? " ag-stamp--animate" : ""}`;
  const wrap = (w, h, svg) => (
    <span className={cls} style={{ color: INKS[ink] || ink, width: w, height: h, transform: tilt ? `rotate(${tilt}deg)` : undefined, ...style }}>
      {svg}
      {children && (shape === "round" || shape === "hex") && <span className="ag-stamp__center">{children}</span>}
    </span>
  );
  const cc = "currentColor";
  if (shape === "rect") {
    const w = size || 210, h = w * (160 / 260);
    return wrap(w, h, (
      <svg viewBox="0 0 260 160" width={w} height={h}>
        <rect x="5" y="5" width="250" height="150" rx="7" fill="none" stroke={cc} strokeWidth="3.5" />
        <rect x="15" y="15" width="230" height="130" rx="3" fill="none" stroke={cc} strokeWidth="1.5" />
        <text x="130" y="42" textAnchor="middle" fill={cc} style={{ ...T, fontSize: 11, letterSpacing: 3 }}>{label}</text>
        <text x="130" y="80" textAnchor="middle" fill={cc} style={{ ...T, fontSize: 24, letterSpacing: 2 }}>{country}</text>
        {region && <text x="130" y="103" textAnchor="middle" fill={cc} style={{ ...T, fontWeight: 600, fontSize: 13, letterSpacing: 2.5 }}>{region}</text>}
        {date && <text x="130" y="133" textAnchor="middle" fill={cc} style={{ ...HAND, fontSize: 17 }}>{date}</text>}
      </svg>
    ));
  }
  if (shape === "oval") {
    const w = size || 220, h = w * (160 / 260);
    return wrap(w, h, (
      <svg viewBox="0 0 260 160" width={w} height={h}>
        <ellipse cx="130" cy="80" rx="124" ry="74" fill="none" stroke={cc} strokeWidth="3.5" />
        <ellipse cx="130" cy="80" rx="112" ry="62" fill="none" stroke={cc} strokeWidth="1.5" />
        <text x="130" y="52" textAnchor="middle" fill={cc} style={{ ...T, fontSize: 10.5, letterSpacing: 2.5 }}>{label}</text>
        <text x="130" y="86" textAnchor="middle" fill={cc} style={{ ...T, fontSize: 21, letterSpacing: 2 }}>{country}</text>
        {region && <text x="130" y="106" textAnchor="middle" fill={cc} style={{ ...T, fontWeight: 600, fontSize: 12, letterSpacing: 2 }}>{region}</text>}
        {date && <text x="130" y="128" textAnchor="middle" fill={cc} style={{ ...HAND, fontSize: 15 }}>{date}</text>}
      </svg>
    ));
  }
  if (shape === "hex") {
    const w = size || 160;
    const pts = (r) => [0, 60, 120, 180, 240, 300].map((a) => {
      const t = ((a - 90) * Math.PI) / 180;
      return `${(100 + r * Math.cos(t)).toFixed(1)},${(100 + r * Math.sin(t)).toFixed(1)}`;
    }).join(" ");
    return wrap(w, w, (
      <svg viewBox="0 0 200 200" width={w} height={w}>
        <polygon points={pts(94)} fill="none" stroke={cc} strokeWidth="3.5" />
        <polygon points={pts(84)} fill="none" stroke={cc} strokeWidth="1.5" />
        <text x="100" y="60" textAnchor="middle" fill={cc} style={{ ...T, fontSize: 9.5, letterSpacing: 2 }}>{label}</text>
        <text x="100" y={children ? 92 : 100} textAnchor="middle" fill={cc} style={{ ...T, fontSize: 17, letterSpacing: 1.5 }}>{country}</text>
        {region && <text x="100" y={children ? 110 : 120} textAnchor="middle" fill={cc} style={{ ...T, fontWeight: 600, fontSize: 11, letterSpacing: 1.5 }}>{region}</text>}
        {date && <text x="100" y="150" textAnchor="middle" fill={cc} style={{ ...HAND, fontSize: 14 }}>{date}</text>}
      </svg>
    ));
  }
  // round (défaut)
  const w = size || 160;
  return wrap(w, w, (
    <svg viewBox="0 0 200 200" width={w} height={w}>
      <circle cx="100" cy="100" r="92" fill="none" stroke={cc} strokeWidth="3.5" />
      <circle cx="100" cy="100" r="62" fill="none" stroke={cc} strokeWidth="1.5" />
      <path id={`agst-${country}-t`} d="M 26,100 A 74,74 0 0 1 174,100" fill="none" />
      <path id={`agst-${country}-b`} d="M 22,100 A 78,78 0 0 0 178,100" fill="none" />
      <text fill={cc} style={{ ...T, fontSize: 15, letterSpacing: 3 }}>
        <textPath href={`#agst-${country}-t`} startOffset="50%" textAnchor="middle">{country}</textPath>
      </text>
      <text fill={cc} style={{ ...T, fontWeight: 600, fontSize: 11.5, letterSpacing: 2.5 }}>
        <textPath href={`#agst-${country}-b`} startOffset="50%" textAnchor="middle">{region || label}</textPath>
      </text>
      <circle cx="30" cy="100" r="3" fill={cc} />
      <circle cx="170" cy="100" r="3" fill={cc} />
      {!children && <text x="100" y="97" textAnchor="middle" fill={cc} style={{ ...T, fontSize: 10, letterSpacing: 1.5 }}>{label}</text>}
      {date && <text x="100" y={children ? 128 : 120} textAnchor="middle" fill={cc} style={{ ...HAND, fontSize: 15 }}>{date}</text>}
    </svg>
  ));
}
