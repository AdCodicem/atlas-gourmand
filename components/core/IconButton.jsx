import React from "react";
import { injectAgStyle } from "./Button.jsx";
const CSS = `
.ag-iconbtn{display:inline-flex;align-items:center;justify-content:center;border:none;cursor:pointer;border-radius:var(--radius-md);transition:background var(--duration-fast) var(--ease-out),transform var(--duration-fast) var(--ease-out);box-sizing:border-box;background:transparent;color:var(--text-secondary)}
.ag-iconbtn:hover:not([disabled]){background:var(--surface-inset);color:var(--text-body)}
.ag-iconbtn:active:not([disabled]){transform:scale(.94)}
.ag-iconbtn[disabled]{opacity:.45;cursor:not-allowed}
.ag-iconbtn--md{width:44px;height:44px}
.ag-iconbtn--sm{width:36px;height:36px}
.ag-iconbtn--outline{border:1.5px solid var(--border-ink);background:var(--surface-card);color:var(--text-body)}
.ag-iconbtn--outline:hover:not([disabled]){background:var(--surface-inset)}
.ag-iconbtn svg{width:20px;height:20px}
.ag-iconbtn--sm svg{width:17px;height:17px}
`;
export function IconButton({ variant = "ghost", size = "md", label, children, ...rest }) {
  injectAgStyle("ag-css-iconbtn", CSS);
  return (
    <button className={`ag-iconbtn ag-iconbtn--${size} ag-iconbtn--${variant}`} aria-label={label} title={label} {...rest}>
      {children}
    </button>
  );
}
