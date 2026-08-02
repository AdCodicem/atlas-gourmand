import React from "react";
import { injectAgStyle } from "../core/Button.jsx";
const CSS = `
.ag-portion{display:flex;align-items:center;justify-content:space-between;gap:16px;background:var(--surface-inset);border-radius:var(--radius-md);padding:12px 16px}
.ag-portion__label{font:600 13px var(--font-body);letter-spacing:var(--tracking-label);text-transform:uppercase;color:var(--text-secondary)}
.ag-portion__ctrl{display:flex;align-items:center;gap:12px}
.ag-portion__btn{width:36px;height:36px;border-radius:var(--radius-md);border:1.5px solid var(--border-ink);background:var(--surface-card);color:var(--text-body);font:600 20px/1 var(--font-body);cursor:pointer;transition:background var(--duration-fast) var(--ease-out),transform var(--duration-fast) var(--ease-out)}
.ag-portion__btn:hover:not([disabled]){background:var(--surface-page)}
.ag-portion__btn:active:not([disabled]){transform:scale(.94)}
.ag-portion__btn[disabled]{opacity:.35;cursor:not-allowed}
.ag-portion__n{font:600 26px var(--font-display);min-width:2ch;text-align:center}
.ag-portion__unit{font:var(--text-hand-md) var(--font-hand);color:var(--text-muted)}
`;
export function PortionCalculator({ value, defaultValue = 4, min = 1, max = 16, label = "Explorateurs à table", onChange, style }) {
  injectAgStyle("ag-css-portion", CSS);
  const [internal, setInternal] = React.useState(defaultValue);
  const n = value ?? internal;
  const set = (next) => {
    const v = Math.min(max, Math.max(min, next));
    if (value == null) setInternal(v);
    onChange && onChange(v);
  };
  return (
    <div className="ag-portion" style={style}>
      <span className="ag-portion__label">{label}</span>
      <span className="ag-portion__ctrl">
        <button className="ag-portion__btn" aria-label="Moins" disabled={n <= min} onClick={() => set(n - 1)}>−</button>
        <span className="ag-portion__n">{n}</span>
        <button className="ag-portion__btn" aria-label="Plus" disabled={n >= max} onClick={() => set(n + 1)}>+</button>
        <span className="ag-portion__unit">pers.</span>
      </span>
    </div>
  );
}
