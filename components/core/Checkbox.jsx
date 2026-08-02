import React from "react";
import { injectAgStyle } from "./Button.jsx";
const CSS = `
.ag-check{display:inline-flex;align-items:center;gap:10px;cursor:pointer;font:15px var(--font-body);color:var(--text-body);min-height:28px;user-select:none}
.ag-check input{position:absolute;opacity:0;width:0;height:0}
.ag-check__box{width:20px;height:20px;flex:none;border-radius:5px;border:1.5px solid var(--ink-500);background:var(--surface-card);display:inline-flex;align-items:center;justify-content:center;transition:background var(--duration-fast) var(--ease-out),border-color var(--duration-fast) var(--ease-out)}
.ag-check__box svg{width:13px;height:13px;stroke:var(--text-on-accent);stroke-width:3;fill:none;opacity:0;transform:scale(.6);transition:opacity var(--duration-fast) var(--ease-out),transform var(--duration-fast) var(--ease-out)}
.ag-check input:checked + .ag-check__box{background:var(--positive);border-color:var(--positive)}
.ag-check input:checked + .ag-check__box svg{opacity:1;transform:scale(1)}
.ag-check input:focus-visible + .ag-check__box{outline:2px solid var(--focus-ring);outline-offset:2px}
.ag-check--struck input:checked ~ .ag-check__text{text-decoration:line-through;color:var(--text-muted)}
`;
export function Checkbox({ checked, defaultChecked, onChange, strikeWhenChecked, children, style }) {
  injectAgStyle("ag-css-check", CSS);
  return (
    <label className={`ag-check${strikeWhenChecked ? " ag-check--struck" : ""}`} style={style}>
      <input type="checkbox" checked={checked} defaultChecked={defaultChecked} onChange={onChange} />
      <span className="ag-check__box">
        <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>
      </span>
      <span className="ag-check__text">{children}</span>
    </label>
  );
}
