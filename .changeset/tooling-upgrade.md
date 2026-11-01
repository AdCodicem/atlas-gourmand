---
"@atlas-gourmand/ui": patch
---

`IngredientList`: an option row's radio is named « 2 piments oiseau » again, not « 2piments oiseau », wherever the row isn't laid out as blocks. `StampAction` catches the strike during render instead of in an effect — same gesture, and React's StrictMode no longer replays it on an already stamped recipe. Built with Vite 8; the declarations are still bundled into one `index.d.ts`.
