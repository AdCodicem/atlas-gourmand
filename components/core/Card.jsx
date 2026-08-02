import React from "react";
import { injectAgStyle } from "./Button.jsx";
const CSS = `
.ag-card{background:var(--surface-card);border-radius:var(--radius-lg);box-shadow:var(--shadow-card);border:1px solid var(--border-soft);box-sizing:border-box}
.ag-card--pad{padding:var(--space-6)}
.ag-card--hover{transition:box-shadow var(--duration-base) var(--ease-out),transform var(--duration-base) var(--ease-out)}
.ag-card--hover:hover{box-shadow:var(--shadow-lift);transform:translateY(-2px)}
.ag-card--dashed{border:var(--border-dashed);box-shadow:none;background:var(--surface-page)}
`;
export function Card({ padded = true, hover, dashed, tilt, style, children, ...rest }) {
  injectAgStyle("ag-css-card", CSS);
  const cls = `ag-card${padded ? " ag-card--pad" : ""}${hover ? " ag-card--hover" : ""}${dashed ? " ag-card--dashed" : ""}`;
  const st = tilt ? { transform: `rotate(${tilt}deg)`, ...style } : style;
  return <div className={cls} style={st} {...rest}>{children}</div>;
}
