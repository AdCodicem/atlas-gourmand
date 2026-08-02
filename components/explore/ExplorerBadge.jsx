import React from "react";
import { injectAgStyle } from "../core/Button.jsx";
import { Stamp } from "../stamps/Stamp.jsx";
const CSS = `
.ag-xbadge{display:flex;flex-direction:column;align-items:center;gap:8px;width:132px;text-align:center}
.ag-xbadge__locked{width:92px;height:92px;border-radius:50%;border:2px dashed var(--ink-300);display:flex;align-items:center;justify-content:center;font:600 26px var(--font-display);color:var(--ink-300)}
.ag-xbadge__name{font:600 14px var(--font-body);color:var(--text-body)}
.ag-xbadge--locked .ag-xbadge__name{color:var(--text-muted)}
.ag-xbadge__count{font:var(--text-hand-md) var(--font-hand);color:var(--text-muted);line-height:1.1}
`;
export function ExplorerBadge({ country, region, count, explored = true, ink = "red", shape = "round", date, style }) {
  injectAgStyle("ag-css-xbadge", CSS);
  return (
    <div className={`ag-xbadge${explored ? "" : " ag-xbadge--locked"}`} style={style}>
      {explored
        ? <Stamp country={country} region={region} ink={ink} shape={shape} size={shape === "rect" || shape === "oval" ? 120 : 92} date={date} tilt={-2} />
        : <span className="ag-xbadge__locked">?</span>}
      <span className="ag-xbadge__name">{country}</span>
      <span className="ag-xbadge__count">{explored ? `${count} recette${count > 1 ? "s" : ""} goûtée${count > 1 ? "s" : ""}` : "à explorer…"}</span>
    </div>
  );
}
