import React from "react";
import { injectAgStyle } from "../core/Button.jsx";
import { Stamp } from "../stamps/Stamp.jsx";
import { Tag } from "../core/Tag.jsx";
const CSS = `
.ag-rcard{background:var(--surface-card);border:1px solid var(--border-soft);border-radius:var(--radius-lg);box-shadow:var(--shadow-card);overflow:hidden;cursor:pointer;transition:box-shadow var(--duration-base) var(--ease-out),transform var(--duration-base) var(--ease-out);box-sizing:border-box;text-align:left;padding:0;display:block;width:100%;font-family:var(--font-body)}
.ag-rcard:hover{box-shadow:var(--shadow-lift);transform:translateY(-2px)}
.ag-rcard__img{position:relative;height:160px;background:repeating-linear-gradient(-45deg,rgba(43,38,32,.05) 0 6px,transparent 6px 14px),var(--surface-inset);display:flex;align-items:center;justify-content:center}
.ag-rcard__img>img{width:100%;height:100%;object-fit:cover}
.ag-rcard__ph{font:12px ui-monospace,monospace;color:var(--text-muted);background:var(--paper-0);padding:3px 8px;border-radius:4px}
.ag-rcard__stamp{position:absolute;right:10px;bottom:-26px}
.ag-rcard__body{padding:16px 16px 14px}
.ag-rcard__title{font:600 19px/1.25 var(--font-display);color:var(--text-body);margin:0 64px 4px 0}
.ag-rcard__sub{font:13px var(--font-body);color:var(--text-muted);margin:0 0 10px}
.ag-rcard__meta{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.ag-rcard__meta span.ag-rcard__time{font:12.5px var(--font-body);color:var(--text-secondary);display:inline-flex;align-items:center;gap:4px}
.ag-rcard__time svg{width:14px;height:14px}
`;
export function RecipeCard({ title, subtitle, country, region, ink = "red", stampShape = "round", time, tags = [], image, imageNote, timeIcon, onClick, style }) {
  injectAgStyle("ag-css-rcard", CSS);
  return (
    <button className="ag-rcard" onClick={onClick} style={style}>
      <div className="ag-rcard__img">
        {image ? <img src={image} alt="" /> : <span className="ag-rcard__ph">[croquis : {imageNote || title}]</span>}
        <span className="ag-rcard__stamp">
          <Stamp country={country} region={region} ink={ink} shape={stampShape} size={stampShape === "round" || stampShape === "hex" ? 84 : 110} tilt={-4} />
        </span>
      </div>
      <div className="ag-rcard__body">
        <h3 className="ag-rcard__title">{title}</h3>
        {subtitle && <p className="ag-rcard__sub">{subtitle}</p>}
        <div className="ag-rcard__meta">
          {time && <span className="ag-rcard__time">{timeIcon}{time}</span>}
          {tags.map((t, i) => <Tag key={i} ink={t.ink || "neutral"} style={{ height: 24, fontSize: 12 }}>{t.label || t}</Tag>)}
        </div>
      </div>
    </button>
  );
}
