const { Icon: AGIcon } = window.AGIcons;
function Header({ active, onNav }) {
  const items = [["home", "Accueil"], ["explore", "Explorer"], ["search", "Recherche"], ["profile", "Ton carnet"]];
  return (
    <header style={{ position: "sticky", top: 0, zIndex: 20, background: "var(--surface-page)", borderBottom: "var(--border-dashed)", padding: "0 32px" }}>
      <div style={{ maxWidth: 1160, margin: "0 auto", display: "flex", alignItems: "center", gap: 32, height: 68 }}>
        <a href="#" onClick={(e) => { e.preventDefault(); onNav("home"); }} style={{ textDecoration: "none", display: "flex", flexDirection: "column", lineHeight: 1 }}>
          <span style={{ font: "600 22px var(--font-display)", color: "var(--text-body)" }}>Atlas Gourmand</span>
          <span style={{ font: "15px var(--font-hand)", color: "var(--visa-red)" }}>carnet de recettes du monde</span>
        </a>
        <nav style={{ display: "flex", gap: 4, marginLeft: "auto" }}>
          {items.map(([id, label]) => (
            <a key={id} href="#" onClick={(e) => { e.preventDefault(); onNav(id); }}
              style={{
                textDecoration: "none", font: `${active === id ? 600 : 500} 15px var(--font-body)`,
                color: active === id ? "var(--text-body)" : "var(--text-secondary)",
                padding: "8px 14px", borderRadius: "var(--radius-md)",
                background: active === id ? "var(--surface-inset)" : "transparent",
              }}>{label}</a>
          ))}
        </nav>
        <span style={{ color: "var(--text-secondary)", display: "inline-flex" }}><AGIcon name="cart" size={20} /></span>
      </div>
    </header>
  );
}
function Footer() {
  return (
    <footer style={{ background: "var(--surface-ink)", color: "var(--text-on-ink)", marginTop: 64 }}>
      <div style={{ maxWidth: 1160, margin: "0 auto", padding: "36px 32px", display: "flex", alignItems: "baseline", gap: 24 }}>
        <span style={{ font: "600 19px var(--font-display)" }}>Atlas Gourmand</span>
        <span style={{ font: "13.5px var(--font-body)", opacity: 0.7 }}>Chaque recette est un visa pour ailleurs.</span>
        <span style={{ marginLeft: "auto", font: "13.5px var(--font-body)", opacity: 0.5 }}>© 2026</span>
      </div>
    </footer>
  );
}
window.AGShell = { Header, Footer };
