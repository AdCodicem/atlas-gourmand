import React from "react";
import { injectAgStyle } from "../core/Button.jsx";
import { Checkbox } from "../core/Checkbox.jsx";
const CSS = `
.ag-shop{background:var(--surface-card);border:1px solid var(--border-soft);border-radius:var(--radius-lg);box-shadow:var(--shadow-card);padding:20px;box-sizing:border-box}
.ag-shop__head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:10px}
.ag-shop__title{font:600 18px var(--font-display);margin:0}
.ag-shop__progress{font:var(--text-hand-md) var(--font-hand);color:var(--text-muted)}
.ag-shop ul{list-style:none;margin:0;padding:0}
.ag-shop li{padding:7px 0;border-bottom:1px dashed var(--line-soft)}
.ag-shop li:last-child{border-bottom:none}
`;
export function ShoppingList({ title = "Liste de courses", items = [], onChange, style }) {
  injectAgStyle("ag-css-shop", CSS);
  const [checked, setChecked] = React.useState(() => new Set());
  const toggle = (id) => {
    const next = new Set(checked);
    next.has(id) ? next.delete(id) : next.add(id);
    setChecked(next);
    onChange && onChange([...next]);
  };
  return (
    <section className="ag-shop" style={style}>
      <header className="ag-shop__head">
        <h3 className="ag-shop__title">{title}</h3>
        <span className="ag-shop__progress">{checked.size} / {items.length} dans le panier</span>
      </header>
      <ul>
        {items.map((it) => (
          <li key={it.id}>
            <Checkbox strikeWhenChecked checked={checked.has(it.id)} onChange={() => toggle(it.id)}>{it.label}</Checkbox>
          </li>
        ))}
      </ul>
    </section>
  );
}
