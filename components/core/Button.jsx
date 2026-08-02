import React from "react";
const CSS = `
.ag-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:none;cursor:pointer;font-family:var(--font-body);font-weight:600;border-radius:var(--radius-md);transition:background var(--duration-fast) var(--ease-out),transform var(--duration-fast) var(--ease-out);text-decoration:none;box-sizing:border-box;white-space:nowrap}
.ag-btn:active:not([disabled]){transform:scale(.98)}
.ag-btn[disabled]{opacity:.45;cursor:not-allowed}
.ag-btn--md{height:44px;padding:0 20px;font-size:15px}
.ag-btn--sm{height:36px;padding:0 14px;font-size:13.5px}
.ag-btn--primary{background:var(--accent);color:var(--text-on-accent)}
.ag-btn--primary:hover:not([disabled]){background:var(--accent-hover)}
.ag-btn--secondary{background:var(--surface-card);color:var(--text-body);border:1.5px solid var(--border-ink)}
.ag-btn--secondary:hover:not([disabled]){background:var(--surface-inset)}
.ag-btn--ghost{background:transparent;color:var(--text-secondary)}
.ag-btn--ghost:hover:not([disabled]){background:var(--surface-inset);color:var(--text-body)}
.ag-btn svg{width:18px;height:18px;flex:none}
`;
export function injectAgStyle(id, css) {
  if (typeof document !== "undefined" && !document.getElementById(id)) {
    const s = document.createElement("style"); s.id = id; s.textContent = css;
    document.head.appendChild(s);
  }
}
export function Button({ variant = "primary", size = "md", icon, full, children, ...rest }) {
  injectAgStyle("ag-css-button", CSS);
  return (
    <button className={`ag-btn ag-btn--${size} ag-btn--${variant}`} style={full ? { width: "100%" } : undefined} {...rest}>
      {icon}{children}
    </button>
  );
}
