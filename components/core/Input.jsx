import React from "react";
import { injectAgStyle } from "./Button.jsx";
const CSS = `
.ag-field{display:flex;flex-direction:column;gap:6px;font-family:var(--font-body)}
.ag-field__label{font-size:13px;font-weight:600;letter-spacing:var(--tracking-label);text-transform:uppercase;color:var(--text-secondary)}
.ag-field__wrap{position:relative;display:flex;align-items:center}
.ag-field__wrap svg{position:absolute;left:14px;width:18px;height:18px;color:var(--text-muted);pointer-events:none}
.ag-input{width:100%;height:44px;box-sizing:border-box;border-radius:var(--radius-sm);border:1.5px solid var(--ink-300);background:var(--surface-card);box-shadow:var(--shadow-inset);padding:0 14px;font:15px var(--font-body);color:var(--text-body);transition:border-color var(--duration-fast) var(--ease-out)}
.ag-input--icon{padding-left:42px}
.ag-input::placeholder{color:var(--text-faint)}
.ag-input:hover{border-color:var(--ink-500)}
.ag-input:focus{outline:none;border-color:var(--ink-900)}
.ag-field__hint{font-size:12.5px;color:var(--text-muted)}
`;
export function Input({ label, hint, icon, style, ...rest }) {
  injectAgStyle("ag-css-input", CSS);
  return (
    <label className="ag-field" style={style}>
      {label && <span className="ag-field__label">{label}</span>}
      <span className="ag-field__wrap">
        {icon}
        <input className={`ag-input${icon ? " ag-input--icon" : ""}`} {...rest} />
      </span>
      {hint && <span className="ag-field__hint">{hint}</span>}
    </label>
  );
}
