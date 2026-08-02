import React from "react";
import { Tag } from "../core/Tag.jsx";
const CSS = `
.ag-filters{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.ag-filters__label{font:600 13px var(--font-body);letter-spacing:var(--tracking-label);text-transform:uppercase;color:var(--text-muted);margin-right:4px}
`;
import { injectAgStyle } from "../core/Button.jsx";
export function FilterChips({ label, options = [], selected = [], onToggle, style }) {
  injectAgStyle("ag-css-filters", CSS);
  return (
    <div className="ag-filters" style={style} role="group" aria-label={label}>
      {label && <span className="ag-filters__label">{label}</span>}
      {options.map((o) => {
        const opt = typeof o === "string" ? { id: o, label: o } : o;
        return (
          <Tag key={opt.id} ink={opt.ink || "neutral"} selected={selected.includes(opt.id)} onClick={() => onToggle && onToggle(opt.id)}>
            {opt.label}
          </Tag>
        );
      })}
    </div>
  );
}
