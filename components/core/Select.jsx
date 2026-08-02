import React from "react";
import { injectAgStyle } from "./Button.jsx";
const CSS = `
.ag-select-wrap{position:relative;display:inline-flex;width:100%}
.ag-select{appearance:none;width:100%;height:44px;box-sizing:border-box;border-radius:var(--radius-sm);border:1.5px solid var(--ink-300);background:var(--surface-card);box-shadow:var(--shadow-inset);padding:0 40px 0 14px;font:15px var(--font-body);color:var(--text-body);cursor:pointer;transition:border-color var(--duration-fast) var(--ease-out)}
.ag-select:hover{border-color:var(--ink-500)}
.ag-select:focus{outline:none;border-color:var(--ink-900)}
.ag-select-wrap::after{content:"";position:absolute;right:16px;top:50%;width:8px;height:8px;border-right:1.75px solid var(--ink-700);border-bottom:1.75px solid var(--ink-700);transform:translateY(-70%) rotate(45deg);pointer-events:none}
`;
export function Select({ label, options = [], style, ...rest }) {
  injectAgStyle("ag-css-select", CSS);
  const sel = (
    <span className="ag-select-wrap">
      <select className="ag-select" {...rest}>
        {options.map((o) => {
          const v = typeof o === "string" ? o : o.value;
          const t = typeof o === "string" ? o : o.label;
          return <option key={v} value={v}>{t}</option>;
        })}
      </select>
    </span>
  );
  if (!label) return <span style={style}>{sel}</span>;
  return (
    <label className="ag-field" style={style}>
      <span className="ag-field__label">{label}</span>
      {sel}
    </label>
  );
}
