import React from "react";
import { injectAgStyle } from "../core/Button.jsx";
import { scaleQty } from "./scaling.js";
const CSS = `
.ag-ing{list-style:none;margin:0;padding:0}
.ag-ing li{display:flex;align-items:baseline;gap:12px;padding:9px 2px;border-bottom:1px dashed var(--line-soft);font:15px var(--font-body);color:var(--text-body)}
.ag-ing li:last-child{border-bottom:none}
.ag-ing__qty{font-weight:700;min-width:84px;text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
.ag-ing__qty em{font-style:normal;font-weight:500;color:var(--text-muted)}
`;
export function IngredientList({ ingredients = [], baseServings = 4, servings = 4, style }) {
  injectAgStyle("ag-css-ing", CSS);
  return (
    <ul className="ag-ing" style={style}>
      {ingredients.map((ing, i) => {
        const { qty, unit } = scaleQty(ing.qty, ing.unit, servings, baseServings);
        return (
          <li key={i}>
            <span className="ag-ing__qty">{qty} <em>{unit}</em></span>
            <span>{ing.name}</span>
          </li>
        );
      })}
    </ul>
  );
}
