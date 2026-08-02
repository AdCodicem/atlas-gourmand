Stepper « pour combien de personnes » (1–16). À coupler avec `IngredientList` : passer la valeur en `servings`.

```jsx
const [n, setN] = React.useState(4);
<PortionCalculator value={n} onChange={setN} />
<IngredientList ingredients={list} baseServings={4} servings={n} />
```
