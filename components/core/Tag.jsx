import React from "react";
import { injectAgStyle } from "./Button.jsx";
const CSS = `
.ag-tag{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px;border-radius:var(--radius-pill);font:500 13px var(--font-body);border:1px solid transparent;box-sizing:border-box;white-space:nowrap}
.ag-tag--btn{cursor:pointer;transition:background var(--duration-fast) var(--ease-out),border-color var(--duration-fast) var(--ease-out)}
.ag-tag--neutral{background:var(--surface-inset);color:var(--text-secondary);border-color:var(--border-soft)}
.ag-tag--btn.ag-tag--neutral:hover{border-color:var(--ink-500)}
.ag-tag--red{background:var(--visa-red-soft);color:var(--visa-red);border-color:color-mix(in oklch,var(--visa-red) 30%,transparent)}
.ag-tag--blue{background:var(--visa-blue-soft);color:var(--visa-blue);border-color:color-mix(in oklch,var(--visa-blue) 30%,transparent)}
.ag-tag--green{background:var(--visa-green-soft);color:var(--visa-green);border-color:color-mix(in oklch,var(--visa-green) 30%,transparent)}
.ag-tag--purple{background:var(--visa-purple-soft);color:var(--visa-purple);border-color:color-mix(in oklch,var(--visa-purple) 30%,transparent)}
.ag-tag--selected{background:var(--ink-900);color:var(--text-on-ink);border-color:var(--ink-900)}
`;
export function Tag({ ink = "neutral", selected, onClick, children, style }) {
  injectAgStyle("ag-css-tag", CSS);
  const cls = `ag-tag ag-tag--${ink}${selected ? " ag-tag--selected" : ""}${onClick ? " ag-tag--btn" : ""}`;
  if (onClick) return <button className={cls} style={style} onClick={onClick}>{children}</button>;
  return <span className={cls} style={style}>{children}</span>;
}
