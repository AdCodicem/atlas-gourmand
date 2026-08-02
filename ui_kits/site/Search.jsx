const { Icon: SIcon } = window.AGIcons;
function Search({ openRecipe }) {
  const { Input, Select, RecipeCard, FilterChips } = window.AGNS;
  const D = window.AGData;
  const [sel, setSel] = React.useState(["facile"]);
  const toggle = (id) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  return (
    <main style={{ maxWidth: 1160, margin: "0 auto", padding: "0 32px" }}>
      <header style={{ padding: "44px 0 20px" }}>
        <h1 style={{ font: "600 34px var(--font-display)", marginBottom: 18 }}>Où va-t-on aujourd'hui ?</h1>
        <div style={{ display: "flex", gap: 12, alignItems: "flex-end" }}>
          <Input icon={<SIcon name="search" />} placeholder="Un plat, un pays, un ingrédient…" style={{ flex: 1, maxWidth: 520 }} />
          <Select options={["Plus récentes", "Temps de cuisson", "Difficulté"]} style={{ width: 190 }} />
        </div>
        <div style={{ marginTop: 14 }}>
          <FilterChips selected={sel} onToggle={toggle} options={[
            { id: "-30", label: "Moins de 30 min" },
            { id: "facile", label: "Facile" },
            { id: "veg", label: "Végétarien", ink: "green" },
            { id: "sansgluten", label: "Sans gluten", ink: "green" },
            { id: "epice", label: "Épicé", ink: "red" },
            { id: "mijote", label: "Mijoté" },
          ]} />
        </div>
      </header>
      <div style={{ font: "13.5px var(--font-body)", color: "var(--text-muted)", marginBottom: 14 }}>6 recettes sur la carte</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20, paddingBottom: 8 }}>
        {D.recipes.map((r) => (
          <RecipeCard key={r.id} {...r} imageNote={r.sketch} timeIcon={<SIcon name="clock" size={14} />} onClick={() => openRecipe(r.id)} />
        ))}
      </div>
    </main>
  );
}
window.AGScreens = Object.assign(window.AGScreens || {}, { Search });
