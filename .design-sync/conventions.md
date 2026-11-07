## Setup

No provider, no theme wrapper. Components are plain CSS Modules React components — load `styles.css` once (it `@import`s `tokens/*.css` and `_ds_bundle.css`) and every component and token is ready. Fonts ("Be Vietnam Pro", "Lora", "Patrick Hand") load from a Google Fonts `@import` baked into that same closure — nothing else to wire up.

## Styling idiom: CSS custom properties, always via the semantic alias

Never hardcode a color, font, radius, or spacing value, and never invent a utility-class vocabulary (this DS has none) — style layout glue you write yourself with these `var(--*)` tokens, the same ones the components use internally:

| Family                                              | Tokens                                                                                                                                                  |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Surfaces                                            | `--surface-page`, `--surface-card`, `--surface-inset`, `--surface-band`, `--surface-ink` (inverted blocks)                                              |
| Text                                                | `--text-body`, `--text-secondary`, `--text-muted`, `--text-faint`, `--text-on-ink`, `--text-on-accent`                                                  |
| Accent                                              | `--accent` (the ONE primary color — vermillon "visa" red), `--accent-hover`, `--accent-2` (blue), `--positive` (green)                                  |
| Visa inks (stamps/badges/tags ONLY, not general UI) | `--visa-red\|blue\|green\|purple` + `-soft` backgrounds                                                                                                 |
| Spacing (4px base)                                  | `--space-1` (4px) … `--space-16` (64px)                                                                                                                 |
| Radius                                              | `--radius-sm` (6px, inputs/chips), `--radius-md` (10px, buttons), `--radius-lg` (14px, cards), `--radius-pill`                                          |
| Type families                                       | `--font-display` (Lora — titles/narrative), `--font-body` (Be Vietnam Pro — UI/body), `--font-hand` (Patrick Hand — annotations/captions only)          |
| Type scale                                          | `--text-hero/h1/h2/h3/body-lg/body-md/body-sm/caption/hand-md/hand-lg`                                                                                  |
| Effects                                             | `--shadow-card`, `--shadow-lift`, `--shadow-inset` (neutral ink-tinted only), `--border-dashed`, `--border-frame`, `--ease-out`, `--duration-fast/base` |
| Tilt                                                | `--tilt-1` (-3deg), `--tilt-2` (2deg), `--tilt-3` (-1.5deg)                                                                                             |

## Brand rules (not optional — these are load-bearing for the identity)

- **French, tutoiement** (informal "tu"), first-person explorer/travel-journal voice for any recipe or narrative copy you write.
- Dish names stay in their original language with correct diacritics (e.g. _Phở bò_, _Bún chả_); put the French description below, never translate the dish name itself.
- **Sentence case everywhere** except stamps and small labels, which are UPPERCASE with letter-spacing (components handle this internally — don't re-uppercase body text yourself).
- **No emoji, ever.** Icons come from `@tabler/icons-react` (plus the few `lucide-react` icons picked by name, such as the basket), stroke width 1.75, for any icon you place outside a component's own icon slot.
- **At most one primary button per view** — `Button` with `variant="primary"` (the `--accent` red) is reserved for the single most important action on screen; every other action is `secondary` or `ghost`.
- **No pure white/black, no gradients, no colored/blurred shadows, no transparency** — this is opaque cream paper with sepia ink. Shadows are always the neutral `--shadow-*` tokens.
- **Tilt tokens are for "pasted into the journal" objects only** — stamps, polaroids, sticky notes. Never apply `--tilt-*` to functional chrome (buttons, inputs, nav bars, cards-as-containers).

## Where the truth lives

- `styles.css` and its `@import` closure (`tokens/*.css`, `_ds_bundle.css`) — the full token catalogue and every component's compiled CSS.
- Each component's `<Name>.prompt.md` — usage guidance and examples.
- Each component's `<Name>.d.ts` — the exact prop contract.

## Example: composing layout glue with the token system

```jsx
import { RecipeCard, Tag } from "@atlas-gourmand/ui";

function RecipeGrid({ recipes }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
        gap: "var(--space-6)",
        padding: "var(--space-8)",
        background: "var(--surface-page)",
      }}
    >
      {recipes.map((r) => (
        <RecipeCard key={r.title} {...r} />
      ))}
    </div>
  );
}
```
