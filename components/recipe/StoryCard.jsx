import React from "react";
import { injectAgStyle } from "../core/Button.jsx";
const CSS = `
.ag-story{position:relative;border:var(--border-dashed);border-radius:var(--radius-lg);background:var(--surface-page);background-image:var(--texture-paper);padding:24px 24px 20px;box-sizing:border-box}
.ag-story__title{display:flex;align-items:center;gap:10px;font:var(--text-hand-lg) var(--font-hand);color:var(--visa-red);margin:0 0 10px}
.ag-story__title svg{width:22px;height:22px;color:var(--visa-red)}
.ag-story__body{font:italic 500 var(--text-body-lg)/1.65 var(--font-display);color:var(--text-secondary);margin:0}
.ag-story__byline{margin-top:14px;font:var(--text-hand-md) var(--font-hand);color:var(--text-muted);text-align:right}
`;
export function StoryCard({ title = "Carnet de route", icon, place, children, style }) {
  injectAgStyle("ag-css-story", CSS);
  return (
    <aside className="ag-story" style={style}>
      <h3 className="ag-story__title">{icon}{title}</h3>
      <p className="ag-story__body">{children}</p>
      {place && <div className="ag-story__byline">— {place}</div>}
    </aside>
  );
}
